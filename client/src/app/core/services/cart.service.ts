import { HttpClient } from "@angular/common/http";
import { computed, effect, inject, Injectable, linkedSignal, signal, untracked } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { map, Observable, of, switchMap, tap, throwError } from "rxjs";
import { environment } from "../../../environments/environment";
import { Cart, LocalCartItem } from "../../shared/models/cart";
import { User } from "../../shared/models/user";
import {
  MAX_ITEMS,
  mergeItems,
  readLocalCart,
  saveLocalCart,
  withQuantity,
} from "../../shared/utils/local-cart";
import { AccountService } from "./account.service";
import { ToastService, toastTypes } from "./toast.service";

// The error of setQuantity when a 51st product is added
export const CART_FULL = "cartFull";

// The error of setQuantity when the API saves less than the asked quantity
const CART_SHORT = "cartShort";

@Injectable({ providedIn: "root" })
export class CartService {
  private http = inject(HttpClient);
  private accountService = inject(AccountService);
  private baseUrl = environment.ApiUrl;
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  // A visitor's cart, saved in the browser
  localItems = signal<LocalCartItem[]>(this.readLocalItems());

  // The lines of the cart ([] if none, or not loaded yet):
  // the server cart for a user, the browser cart for a visitor
  items = computed<LocalCartItem[]>(() =>
    this.accountService.currentUser() ? (this.cart()?.items ?? []) : this.localItems(),
  );

  // All the items: 2 of one product + 1 of another = 3
  count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  // true once a user was here: a user that goes away is a log out
  private hadUser = false;
  private cartLoadRetry = signal(0);
  cartLoadError = signal(false);

  constructor() {
    // Runs each time the user changes: log in, app start, log out.
    // A new user, or a log out, stops a request that is still running
    effect((onCleanup) => {
      if (!this.accountService.currentUser()) {
        // Log out: the next visitor starts with an empty cart
        if (this.hadUser) this.setLocalItems([]);
        this.hadUser = false;
        return;
      }
      this.hadUser = true;
      this.cartLoadRetry();

      // untracked: a change of the local cart does not run this again
      const local = untracked(this.localItems);
      const request = local.length > 0 ? this.mergeLocalCart(local) : this.loadCart();
      onCleanup(() => request.unsubscribe());
    });
  }

  // The cart of the logged-in user. null: not loaded yet.
  // A new user (log in, log out) starts again at null
  cart = linkedSignal<User | null, Cart | null>({
    source: this.accountService.currentUser,
    computation: () => null,
  });

  // Login required: call it only when there is a current user
  loadCart() {
    this.cartLoadError.set(false);
    return this.http.get<Cart>(this.baseUrl + "cart").subscribe({
      next: (cart) => {
        this.cart.set(cart);
        this.cartLoadError.set(false);
      },
      error: () => {
        this.cart.set(null);
        this.cartLoadError.set(true);
      },
    });
  }

  retryLoadCart() {
    this.cartLoadRetry.update((attempt) => attempt + 1);
  }

  // How many of this product are in the cart (0 if none)
  quantityOf(productId: number) {
    return this.items().find((item) => item.productId === productId)?.quantity ?? 0;
  }

  // Puts this quantity of the product in the cart (0 takes it out).
  // POST replaces the whole cart, so it sends every item, with this one changed.
  // Not loaded yet: it reads the cart first, so the other items are kept.
  // It answers with the new lines of the cart, for a user and for a visitor
  setQuantity(productId: number, quantity: number): Observable<LocalCartItem[]> {
    // A visitor: the cart is in the browser. of() answers at once, like a request
    if (!this.accountService.currentUser()) {
      const items = withQuantity(this.localItems(), productId, quantity);
      if (items.length > MAX_ITEMS) return throwError(() => CART_FULL);
      this.setLocalItems(items);
      return of(items);
    }
    return this.readCart()
      .pipe(
        switchMap((cart) => {
          const items = withQuantity(cart.items, productId, quantity);
          if (items.length > MAX_ITEMS) {
            return throwError(() => CART_FULL);
          }
          return this.save(items, cart.deliveryMethodId);
        }),
        map((cart) => {
          const line = cart.items.find((item) => item.productId === productId);
          // No line: the saved quantity is 0
          const saved = line?.quantity ?? 0;
          if (saved < quantity) {
            // The cart signal already has the saved cart (see save)
            throw CART_SHORT;
          }
          return cart.items;
        }),
      );
  }

  // After log in: the visitor's cart goes into the user's cart, in one POST.
  // Failed: the server cart stays, the local cart too (it tries again at the next log in or reload)
  private mergeLocalCart(local: LocalCartItem[]) {
    // true when the two carts have more than 50 products: mergeItems keeps the first 50
    let tooMany = false;
    return this.http
      .get<Cart>(this.baseUrl + "cart")
      .pipe(
        // The server cart shows at once, and stays if the merge fails
        tap((cart) => this.cart.set(cart)),
        switchMap((cart) => {
          const allItems = [...cart.items, ...local];
          const ids = new Set(allItems.map((item) => item.productId));
          tooMany = ids.size > MAX_ITEMS;
          const items = mergeItems(cart.items, local);
          return this.save(items, cart.deliveryMethodId);
        }),
      )
      .subscribe({
        next: () => {
          this.setLocalItems([]);
          if (tooMany) {
            this.toastService.exposeToastEvent(
              this.transloco.translate("product.mergeTooMany"),
              toastTypes.Warning,
            );
          }
        },
        error: () => {
          this.toastService.exposeToastEvent(
            this.transloco.translate("product.mergeError"),
            toastTypes.Error,
          );
        },
      });
  }

  // Saves this whole list of lines in one go (the cart page fixes the stock with it).
  // A visitor: the browser. A user: one POST, which replaces the whole cart
  setItems(items: LocalCartItem[]): Observable<LocalCartItem[]> {
    if (!this.accountService.currentUser()) {
      this.setLocalItems(items);
      return of(items);
    }

    const deliveryMethodId = this.cart()?.deliveryMethodId ?? null;
    return this.save(items, deliveryMethodId)
      .pipe(
        map((cart) => cart.items),
      );
  }

  /*
    Saves the delivery method the buyer chose on the server cart.
    createOrder reads it from there (without it: "Invalid delivery method").
    The items are sent again because POST /api/cart replaces the whole cart.
    ex: subtotal: 7.00, deliveryFee: 5.00, total: 12.00 is what Stripe charged.
  */
  setDeliveryMethod(deliveryMethodId: number) {
    return this.readCart()
      .pipe(
        tap((cart) => this.cart.set(cart)),
        switchMap((cart) => this.save(cart.items, deliveryMethodId)),
      );
  }

  // The user's cart: from the signal, or from the API when it is not loaded yet
  private readCart(): Observable<Cart> {
    const current = this.cart();
    return current ? of(current) : this.http.get<Cart>(this.baseUrl + "cart");
  }

  // The POST of the user's cart. It replaces the whole cart on the server,
  // and the answer goes into the cart signal
  private save(items: LocalCartItem[], deliveryMethodId: number | null) {
    const body = { items, deliveryMethodId };
    return this.http
      .post<Cart>(this.baseUrl + "cart", body)
      .pipe(tap((cart) => this.cart.set(cart)));
  }

  private readLocalItems(): LocalCartItem[] {
    try {
      return readLocalCart();
    } catch {
      this.toastService.exposeToastEvent(
        this.transloco.translate("product.cartReadError"),
        toastTypes.Error,
      );
      return [];
    }
  }

  // Saves the visitor's cart in the signal and in the browser
  private setLocalItems(items: LocalCartItem[]) {
    this.localItems.set(items);
    const saved = saveLocalCart(items);
    if (!saved) {
      // The cart still works until the next reload.
      // Show this toast after the caller's "Added to your cart" toast.
      setTimeout(() => {
        this.toastService.exposeToastEvent(
          this.transloco.translate("product.cartNotSaved"),
          toastTypes.Warning,
        );
      });
    }
  }
}