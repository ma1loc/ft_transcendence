import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { ShopService } from "../../core/services/shop.service";
import { Icon } from "../../shared/components/icon/icon";
import { FormsModule } from "@angular/forms";
import { Button } from "../../shared/components/button/button";
import { InputField } from "../../shared/directives/input";
import { ShopParams } from "../../shared/models/shopParams";
import { shuffle } from "../../shared/utils/shuffle";
import { Product } from "../../shared/models/product";
import { ProductItem } from "../shop/product-item/product-item";

@Component({
  selector: "app-home",
  imports: [RouterLink, TranslocoPipe, Icon, FormsModule, Button, InputField, ProductItem],
  templateUrl: "./home.html",
  styleUrl: "./home.css",
})
export class Home implements OnInit {
  shopService = inject(ShopService);
  private router = inject(Router);
  query = signal("");

  // 4 random types: shuffle a copy, then take the first 4
  popularTypes = computed(() => shuffle(this.shopService.types()).slice(0, 4));

  // One class per arch, in order: short, tall, mid
  archShapes = ["arch-short", "arch-tall", "arch-mid"];

  heroProducts = computed(() => this.shopService.homeProducts().slice(0, 3));
  gridProducts = computed(() => this.shopService.homeProducts().slice(3, 11));

  ngOnInit(): void {
    this.shopService.getTypes();
    this.shopService.getRandomProducts();
  }

  search() {
    // New ShopParams: old filters, sort and page from a past visit are cleared
    const params = new ShopParams();
    params.search = this.query().trim();
    this.shopService.shopParams.set(params);
    // An empty search is just /shop: null leaves q out of the address
    this.router.navigate(["/shop"], { queryParams: { q: params.search || null } });
  }

  filterByType(type: string) {
    const params = new ShopParams();
    params.types = [type];
    this.shopService.shopParams.set(params);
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

  showAllProducts() {
    this.shopService.shopParams.set(new ShopParams());
  }
}
