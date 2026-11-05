import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { ShopService } from "../../core/services/shop.service";
import { Icon } from "../../shared/components/icon/icon";
import { FormsModule } from "@angular/forms";
import { Button } from "../../shared/components/button/button";
import { InputField } from "../../shared/directives/input";
import { ShopParams } from "../../shared/models/shopParms";
import { shuffle } from "../../shared/utils/shuffle";

@Component({
  selector: "app-home",
  imports: [RouterLink, TranslocoPipe, Icon, FormsModule, Button, InputField],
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
  gridProducts = computed(() => this.shopService.homeProducts().slice(3));

  ngOnInit(): void {
    // 13 and 14 add their calls here
    this.shopService.getTypes();
    this.shopService.getRandomProducts(11);
  }
  search() {
    // New ShopParams: old filters, sort and page from a past visit are cleared
    const params = new ShopParams();
    params.search.set(this.query().trim());
    this.shopService.shopParams = params;
    this.router.navigate(["/shop"]);
  }
  filterByType(type: string) {
    const params = new ShopParams();
    params.types = [type];
    this.shopService.shopParams = params;
  }
}
