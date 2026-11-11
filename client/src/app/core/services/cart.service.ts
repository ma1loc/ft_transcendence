import { HttpClient } from "@angular/common/http";
import { computed, effect, inject, Injectable, linkedSignal } from "@angular/core";
import { map, of, switchMap, tap } from "rxjs";
import { environment } from "../../../environments/environment";
import { Cart } from "../../shared/models/cart";
import { User } from "../../shared/models/user";
import { AccountService } from "./account.service";

@Injectable({ providedIn: "root" })
export class CartService {
  private http = inject(HttpClient);
  private accountService = inject(AccountService);
  private baseUrl = environment.ApiUrl;

  // The lines of the cart ([] if none, or not loaded yet)
  items = computed(() => this.cart()?.items ?? []);

  // All the items: 2 of one product + 1 of another = 3
  count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  constructor() {
    // Loads the cart each time a user logs in (or is found at app start).
    // A new user, or a log out, stops a request that is still running
    effect((onCleanup) => {
      if (!this.accountService.currentUser()) return;
      const request = this.loadCart();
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
  // Not loaded yet: it reads the cart first, so the other items are kept
  setQuantity(productId: number, quantity: number) {
    const current = this.cart();
    const cart$ = current ? of(current) : this.http.get<Cart>(this.baseUrl + "cart");

    return cart$.pipe(
      map((cart) => {
        const items = cart.items.map((item) => ({
          productId: item.productId,
          quantity: item.productId === productId ? quantity : item.quantity,
        }));
        if (!items.some((item) => item.productId === productId)) {
          items.push({ productId, quantity });
        }
        return {
          items: items.filter((item) => item.quantity > 0),
          deliveryMethodId: cart.deliveryMethodId,
        };
      }),
      switchMap((body) => this.http.post<Cart>(this.baseUrl + "cart", body)),
      tap((cart) => this.cart.set(cart)),
    );
  }
}