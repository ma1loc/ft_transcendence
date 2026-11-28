import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { computed, effect, inject, Injectable, linkedSignal, signal, untracked } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { catchError, concatMap, from, map, Observable, of, switchMap, tap, throwError, toArray } from "rxjs";
import { environment } from "../../../environments/environment";
import { Cart, LocalCartItem } from "../../shared/models/cart";
import { Product } from "../../shared/models/product";
import { User } from "../../shared/models/user";
import { AccountService } from "./account.service";
import { ShopService } from "./shop.service";
import { ToastService, toastTypes } from "./toast.service";


// The key of the visitor's cart in localStorage
const CART_KEY = "cart";

// The API's limits: 50 products in a cart, 1 to 99 of each
const MAX_ITEMS = 50;
const MAX_QUANTITY = 99;

// The error of setQuantity when a 51st product is added
export const CART_FULL = "cartFull";

@Injectable({ providedIn: "root" })
export class CartService {
  private http = inject(HttpClient);
  private accountService = inject(AccountService);
  private baseUrl = environment.ApiUrl;
  private shopService = inject(ShopService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  // A visitor's cart, saved in the browser
  localItems = signal<LocalCartItem[]>(readLocalCart());

  // The lines of the cart ([] if none, or not loaded yet):
  // the server cart for a user, the browser cart for a visitor
  items = computed<LocalCartItem[]>(() =>
    this.accountService.currentUser() ? (this.cart()?.items ?? []) : this.localItems(),
  );

  // All the items: 2 of one product + 1 of another = 3
  count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  // true once a user was here: a user that goes away is a log out
  private hadUser = false;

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
    return this.http.get<Cart>(this.baseUrl + "cart").subscribe({
      next: (cart) => this.cart.set(cart),
      // The page works without it: it just doesn't say what is in the cart
      error: () => this.cart.set(null),
    });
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

    const current = this.cart();
    const cart$ = current ? of(current) : this.http.get<Cart>(this.baseUrl + "cart");

    return cart$.pipe(
      map((cart) => ({
        items: withQuantity(cart.items, productId, quantity),
        deliveryMethodId: cart.deliveryMethodId,
      })),
      switchMap((body) =>
        body.items.length > MAX_ITEMS
          ? throwError(() => CART_FULL)
          : this.http.post<Cart>(this.baseUrl + "cart", body),
      ),
      tap((cart) => this.cart.set(cart)),
      map((cart) => cart.items),
    );
  }

  // After log in: the visitor's cart goes into the user's cart, in one POST.
  // Failed: the server cart stays, the local cart too (it tries again at the next log in or reload)
  private mergeLocalCart(local: LocalCartItem[]) {
    return this.http
      .get<Cart>(this.baseUrl + "cart")
      .pipe(
        // The server cart shows at once, and stays if the merge fails
        tap((cart) => this.cart.set(cart)),
        switchMap((cart) =>
          this.getStock([...cart.items, ...local]).pipe(
            map((products) => ({
              items: mergeItems(cart.items, local, products),
              deliveryMethodId: cart.deliveryMethodId,
            })),
          ),
        ),
        switchMap((body) => this.http.post<Cart>(this.baseUrl + "cart", body)),
      )
      .subscribe({
        next: (cart) => {
          this.cart.set(cart);
          this.setLocalItems([]);
        },
        error: () => {
          this.toastService.exposeToastEvent(
            this.transloco.translate("product.mergeError"),
            toastTypes.Error,
          );
        },
      });
  }

  // One request per product, one after the other (nginx refuses a burst of more than ~10).
  // A product that is gone (404) is null. Another error stops the merge
  private getStock(items: LocalCartItem[]) {
    const ids = new Set(items.map((item) => item.productId));
    return from(ids).pipe(
      concatMap((id) =>
        this.shopService
          .getProduct(id)
          .pipe(
            catchError((error: HttpErrorResponse) =>
              error.status === 404 ? of(null) : throwError(() => error),
            ),
          ),
      ),
      toArray(),
    );
  }

  // Saves this whole list of lines in one go (the cart page fixes the stock with it).
  // A visitor: the browser. A user: one POST, which replaces the whole cart
  setItems(items: LocalCartItem[]): Observable<LocalCartItem[]> {
    if (!this.accountService.currentUser()) {
      this.setLocalItems(items);
      return of(items);
    }

    const body = { items, deliveryMethodId: this.cart()?.deliveryMethodId ?? null };
    return this.http.post<Cart>(this.baseUrl + "cart", body).pipe(
      tap((cart) => this.cart.set(cart)),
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
    const body = { items: this.cart()?.items ?? [], deliveryMethodId };
    return this.http.post<Cart>(this.baseUrl + "cart", body).pipe(tap((cart) => this.cart.set(cart)));
  }

  // Saves the visitor's cart in the signal and in the browser
  private setLocalItems(items: LocalCartItem[]) {
    this.localItems.set(items);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // Storage full or blocked: the cart works until the next reload
    }
  }
}


// The list with this product at this quantity. Same order; a new product goes
// at the end; 0 takes it out
function withQuantity(items: LocalCartItem[], productId: number, quantity: number) {
  const next = items.map((item) => ({
    productId: item.productId,
    quantity: item.productId === productId ? quantity : item.quantity,
  }));
  if (!next.some((item) => item.productId === productId)) {
    next.push({ productId, quantity });
  }
  return next.filter((item) => item.quantity > 0);
}

// The user's cart with the visitor's cart added. The same product adds up,
// never more than its stock or 99; stock 0 or gone: out. Server items first, 50 at most
function mergeItems(server: LocalCartItem[], local: LocalCartItem[], products: (Product | null)[]) {
  const stock = new Map<number, number>();
  for (const product of products) {
    if (product) stock.set(product.id, product.quantityInStock);
  }

  // A Map keeps the order: the server items, then the new ones
  const total = new Map<number, number>();
  for (const item of [...server, ...local]) {
    total.set(item.productId, (total.get(item.productId) ?? 0) + item.quantity);
  }

  return [...total]
    .map(([productId, quantity]) => ({
      productId,
      quantity: Math.min(quantity, MAX_QUANTITY, stock.get(productId) ?? 0),
    }))
    .filter((item) => item.quantity > 0)
    .slice(0, MAX_ITEMS);
}

// The visitor's cart saved in the browser. Bad JSON, a bad line,
// or the same product twice: an empty cart
function readLocalCart(): LocalCartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
    if (!Array.isArray(saved) || saved.length > MAX_ITEMS || !saved.every(isCartLine)) {
      return [];
    }
    const ids = new Set(saved.map((item) => item.productId));
    if (ids.size !== saved.length) return [];
    return saved.map((item) => ({ productId: item.productId, quantity: item.quantity }));
  } catch {
    return [];
  }
}

// A whole product id (1 or more) and a whole quantity from 1 to 99
function isCartLine(value: unknown): value is LocalCartItem {
  const item = value as LocalCartItem | null;
  return (
    typeof item === "object" &&
    item !== null &&
    Number.isInteger(item.productId) &&
    item.productId > 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= MAX_QUANTITY
  );
}