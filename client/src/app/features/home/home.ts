import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { ShopService } from "../../core/services/shop.service";
import { Icon } from "../../shared/components/icon/icon";
import { FormsModule } from "@angular/forms";
import { Button } from "../../shared/components/button/button";
import { InputField } from "../../shared/directives/input";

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

  // The first four types from the API (13 loads them)
  popularTypes = computed(() => this.shopService.types().slice(0, 4));

  ngOnInit(): void {
    // 13 and 14 add their calls here
  }

  search() {
    const search = this.query().trim();
    // null removes the param: an empty search opens /shop with no ?search=
    this.router.navigate(["/shop"], { queryParams: { search: search || null } });
  }
}
