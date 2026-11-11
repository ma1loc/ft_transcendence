import { Component, computed, DestroyRef, inject, signal } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { HttpErrorResponse } from "@angular/common/http";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CurrencyPipe } from "@angular/common";
import { TranslocoPipe } from "@jsverse/transloco";
import { Subscription } from "rxjs";
import { ShopService } from "../../../core/services/shop.service";
import { Product } from "../../../shared/models/product";
import { Icon } from "../../../shared/components/icon/icon";
import { Button } from "../../../shared/components/button/button";

// 5 or fewer: "Only 3 left"
const LOW_STOCK = 5;

type StockLevel = "in" | "low" | "out";

@Component({
  selector: "app-product-details",
  imports: [RouterLink, CurrencyPipe, TranslocoPipe, Icon, Button],
  templateUrl: "./product-details.html",
  styleUrl: "./product-details.css",
})
export class ProductDetails {
  private shopService = inject(ShopService);
  private route = inject(ActivatedRoute);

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
}
