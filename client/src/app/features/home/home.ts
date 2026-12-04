import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { Router, RouterLink } from "@angular/router";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { AccountService } from "../../core/services/account.service";
import { ShopService } from "../../core/services/shop.service";
import { ToastService, toastTypes } from "../../core/services/toast.service";
import { Icon } from "../../shared/components/icon/icon";
import { FormsModule } from "@angular/forms";
import { Button } from "../../shared/components/button/button";
import { InputField } from "../../shared/directives/input";
import { shuffle } from "../../shared/utils/shuffle";
import { Product } from "../../shared/models/product";
import { ProductItem } from "../shop/product-item/product-item";
import { SignalrService } from "../../core/services/signalr.service";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

@Component({
  selector: "app-home",
  imports: [RouterLink, TranslocoPipe, Icon, FormsModule, Button, InputField, ProductItem],
  templateUrl: "./home.html",
  styleUrl: "./home.css",
})
export class Home implements OnInit {
  shopService = inject(ShopService);
  readonly currentUser = inject(AccountService).currentUser;
  private router = inject(Router);
  private signalrService = inject(SignalrService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);
  query = signal("");

  // 4 random types: shuffle a copy, then take the first 4
  popularTypes = computed(() => shuffle(this.shopService.types()).slice(0, 4));

  // One class per arch, in order: short, tall, mid
  archShapes = ["arch-short", "arch-tall", "arch-mid"];

  heroProducts = computed(() => this.shopService.homeProducts().slice(0, 3));
  gridProducts = computed(() => this.shopService.homeProducts().slice(3, 11));

  constructor() {
    // A product of the home changed: get it again and put it in its place.
    // Gone in the meantime (404): take it out
    this.signalrService.productUpdated
      .pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (!this.isOnHome(event.id)) {
          return;
        }
        this.shopService
          .getProduct(event.id)
          .subscribe({
            next: (product) => this.replaceProduct(product),
            error: (error: HttpErrorResponse) => {
              if (error.status === 404) {
                this.removeProduct(event.id);
                return;
              }
              this.toastService.exposeToastEvent(
                this.transloco.translate("product.loadError"),
                toastTypes.Error,
              );
            },
          });
      });

    // A product of the home was deleted: take it out
    this.signalrService.productDeleted
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.removeProduct(event.id));
  }

  ngOnInit(): void {
    this.shopService.getTypes();
    this.shopService.getRandomProducts();
  }

  private isOnHome(id: number) {
    const products = this.shopService.homeProducts();
    return products.some((product) => product.id === id);
  }

  private replaceProduct(product: Product) {
    this.shopService.homeProducts.update((list) =>
      list.map((item) => (item.id === product.id ? product : item)),
    );
  }

  private removeProduct(id: number) {
    this.shopService.homeProducts.update((list) =>
      list.filter((item) => item.id !== id),
    );
  }

  search() {
    // Only q in the address: old filters, sort and page from a past visit are
    // gone. An empty search is just /shop (null leaves q out)
    this.router.navigate(["/shop"], { queryParams: { q: this.query().trim() || null } });
  }

  // The first product of each type, 6 types. From product 11 on: those are not
  // in the arches or the grid, so no photo is on the page twice
  categoryTiles = computed(() => {
    const byType = new Map<string, Product>();
    for (const product of this.shopService.homeProducts().slice(11)) {
      if (!byType.has(product.type)) {
        byType.set(product.type, product);
      }
    }
    return [...byType.values()].slice(0, 6);
  });

  // One row per item: its icon, and the start of its text keys
  whyItems = [
    { icon: "verified", key: "seller" },
    { icon: "chat", key: "chat" },
    { icon: "lock", key: "payment" },
    { icon: "language", key: "language" },
  ];
}
