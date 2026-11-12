import { Component, computed, DestroyRef, inject, linkedSignal, signal } from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { HttpErrorResponse } from "@angular/common/http";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CurrencyPipe } from "@angular/common";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { Subscription } from "rxjs";
import { ShopService } from "../../../core/services/shop.service";
import { Product } from "../../../shared/models/product";
import { Icon } from "../../../shared/components/icon/icon";
import { Button } from "../../../shared/components/button/button";
import { QtyStepper } from "../../../shared/components/qty-stepper/qty-stepper";
import { AccountService } from "../../../core/services/account.service";
import { CartService } from "../../../core/services/cart.service";
import { ToastService, toastTypes } from "../../../core/services/toast.service";

// 5 or fewer: "Only 3 left"
const LOW_STOCK = 5;

// The API takes 1 to 99 of one product
const MAX_QUANTITY = 99;

type StockLevel = "in" | "low" | "out";

@Component({
  selector: "app-product-details",
  imports: [RouterLink, CurrencyPipe, TranslocoPipe, Icon, Button, QtyStepper],
  templateUrl: "./product-details.html",
  styleUrl: "./product-details.css",
})
export class ProductDetails {
  private shopService = inject(ShopService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private accountService = inject(AccountService);
  private cartService = inject(CartService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  // null while it loads, and when it failed
  product = signal<Product | null>(null);
  state = signal<"loading" | "ready" | "notFound" | "error">("loading");

  // "in", "low" or "out": the class, the icon and the words of the stock line
  stock = computed<StockLevel>(() => {
    const quantity = this.product()?.quantityInStock ?? 0;
    if (quantity === 0) return "out";
    return quantity <= LOW_STOCK ? "low" : "in";
  });

  // The product's photos. The API gives one photo today (pictureUrl): a list of one
  photos = computed(() => {
    const product = this.product();
    return product ? [product.pictureUrl] : [];
  });

  // The place in photos() of the photo in the big frame
  shown = signal(0);

  stockIcons: Record<StockLevel, string> = { in: "check_circle", low: "warning", out: "cancel" };

  // Never more than the stock, and 99 at most
  maxQuantity = computed(() => Math.min(this.product()?.quantityInStock ?? 0, MAX_QUANTITY));

  // How many of this product the cart has (0: none)
  inCart = computed(() => {
    const product = this.product();
    return product ? this.cartService.quantityOf(product.id) : 0;
  });

  // The number in the stepper: the number in the cart (1 if none), never over the max.
  // It starts again each time the product or the cart changes
  quantity = linkedSignal(() => Math.min(Math.max(this.inCart(), 1), this.maxQuantity()));

  // true while the cart is saved: the button waits
  saving = signal(false);


  private id = 0;
  private request?: Subscription;

  constructor() {
    // The id in the address. A new id (Back, a link to another product) loads again
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.id = Number(params.get("id"));
      this.load();
    });

    // Leaving the page stops a request that is still running
    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
  }

  // Also the "Try again" button
  load() {
    this.request?.unsubscribe();
    this.product.set(null);
    this.shown.set(0);

    // /shop/abc, /shop/0, /shop/1.5: no such product, no request
    if (!Number.isInteger(this.id) || this.id < 1) {
      this.state.set("notFound");
      return;
    }

    this.state.set("loading");
    this.request = this.shopService.getProduct(this.id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.state.set("ready");
      },
      // The page shows the error, not the console
      error: (error: HttpErrorResponse) => {
        this.state.set(error.status === 404 ? "notFound" : "error");
      },
    });
  }


  addToCart(product: Product) {
    // A visitor logs in first, then comes back here
    if (!this.accountService.currentUser()) {
      this.router.navigate(["/account/login"], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    const wasInCart = this.inCart() > 0;
    this.saving.set(true);
    this.cartService.setQuantity(product.id, this.quantity()).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast(wasInCart ? "product.cartUpdated" : "product.added", toastTypes.Success);
      },
      error: () => {
        this.saving.set(false);
        this.toast("product.cartError", toastTypes.Error);
      },
    });
  }

  private toast(key: string, type: toastTypes) {
    this.toastService.exposeToastEvent(this.transloco.translate(key), type);
  }
}
