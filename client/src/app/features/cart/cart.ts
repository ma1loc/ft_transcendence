import { Component, computed, effect, inject, signal, untracked } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Router } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { concatMap, defaultIfEmpty, EMPTY, from, takeWhile } from "rxjs";
import { AccountService } from "../../core/services/account.service";
import { CartService } from "../../core/services/cart.service";
import { ShopService } from "../../core/services/shop.service";
import { SignalrService } from "../../core/services/signalr.service";
import { Alert } from "../../shared/components/alert/alert";
import { EmptyState } from "../../shared/components/empty-state/empty-state";
import { Product } from "../../shared/models/product";
import { CartItem } from "./cart-item/cart-item";
import { OrderSummary } from "../../shared/components/order-summary/order-summary";

// A line of the page: the product and how many are in the cart
type CartLine = { product: Product; quantity: number };

@Component({
  selector: "app-cart",
  imports: [TranslocoPipe, EmptyState, CartItem, OrderSummary, Alert],
  templateUrl: "./cart.html",
  styleUrl: "./cart.css",
})
export class Cart {
  private router = inject(Router);
  private accountService = inject(AccountService);
  private shopService = inject(ShopService);
  private signalrService = inject(SignalrService);
  cartService = inject(CartService);

  // The products of the cart, from the API: name, price, photo, stock
  products = signal<Product[]>([]);
  loading = signal(false);
  error = signal(false);

  // true when the page took out or lowered a product: the alert above the lines
  stockChanged = signal(false);

  // A user's cart that is not loaded yet: wait, it is not empty
  cartLoading = computed(() => !!this.accountService.currentUser() && this.cartService.cart() === null);

  // One line per product of the cart, with its loaded product.
  // A product that is not loaded (or is gone) has no line
  lines = computed(() => {
    const lines: CartLine[] = [];
    for (const item of this.cartService.items()) {
      const product = this.productOf(item.productId);
      if (product) lines.push({ product, quantity: item.quantity });
    }
    return lines;
  });

  // The summary: the items and their price, from the loaded lines
  itemCount = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  subtotal = computed(() => this.lines().reduce((sum, line) => sum + line.product.price * line.quantity, 0));

  // 3 grey lines while the products load
  skeletonLines = Array.from({ length: 3 }, (_, index) => index);

  constructor() {
    // Each time the cart has a product the page has not loaded yet, it loads it.
    // A new quantity or a removed line loads nothing
    effect((onCleanup) => {
      if (this.error()) return;
      const loaded = untracked(this.products);
      const missing = this.cartService
        .items()
        .map((item) => item.productId)
        .filter((id) => !loaded.some((product) => product.id === id));
      if (missing.length === 0) return;

      const request = this.loadProducts(missing);
      onCleanup(() => request.unsubscribe());
    });

    // A product of the cart changed (stock, price) or was deleted
    this.signalrService.productUpdated
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.reloadProduct(event.id));
    this.signalrService.productDeleted
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.reloadProduct(event.id));

    // Back after a lost connection: every product of the cart loads again
    this.signalrService.reconnected
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.reloadAll());
  }

  private reloadAll() {
    const items = this.cartService.items();
    const ids = items.map((item) => item.productId);
    this.products.set([]);
    this.loadProducts(ids);
  }

  // Loads one product of the cart again. checkStock then fixes the cart:
  // less stock lowers the quantity, a deleted product (404) leaves the cart
  private reloadProduct(id: number) {
    const items = this.cartService.items();
    const inCart = items.some((item) => item.productId === id);
    if (!inCart) {
      return;
    }

    this.products.update((list) => list.filter((product) => product.id !== id));
    this.loadProducts([id]);
  }

  // All the missing products in one request. A product that is gone is not in
  // the answer. A failed request shows "Try again"
  private loadProducts(ids: number[]) {
    this.loading.set(true);
    return this.shopService
      .getProductsByIds(ids)
      .subscribe({
        next: (products) => {
          this.products.update((list) => [...list, ...products]);
          this.loading.set(false);
          this.checkStock();
        },
        error: () => {
          this.loading.set(false);
          this.error.set(true);
        },
      });
  }

  // A product that is gone, sold out, or with less stock than the cart:
  // fixes each changed line one command at a time using the latest revision
  private checkStock() {
    const fixes = this.cartService
      .items()
      .map((item) => {
        // No product: it is gone, so its stock is 0
        const stock = this.productOf(item.productId)?.quantityInStock ?? 0;
        const quantity = Math.min(item.quantity, stock);
        return {
          productId: item.productId,
          quantity,
          changed: quantity !== item.quantity,
        };
      })
      .filter((item) => item.changed);

    if (fixes.length === 0) {
      return;
    }

    this.stockChanged.set(true);
    const user = this.accountService.currentUser();
    from(fixes)
      .pipe(
        concatMap((fix) => {
          const command = this.accountService.currentUser() !== user
            ? EMPTY
            : fix.quantity === 0
              ? this.cartService.remove(fix.productId)
              : this.cartService.setQuantity(fix.productId, fix.quantity);
          return command.pipe(defaultIfEmpty(null));
        }),
        takeWhile((cart) => cart !== null),
      )
      .subscribe();
  }

  // The loaded product with this id. Not loaded, or gone: undefined
  private productOf(productId: number) {
    return this.products().find((product) => product.id === productId);
  }


  // "Try again": the effect runs again and loads what is missing
  retry() {
    if (this.cartService.cartLoadError()) {
      this.cartService.retryLoadCart();
      return;
    }
    this.error.set(false);
  }

  // The button of the empty cart
  goToShop() {
    this.router.navigateByUrl("/shop");
  }
}
