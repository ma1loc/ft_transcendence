import { Component, inject, OnInit } from "@angular/core";
import { RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { ShopService } from "../../core/services/shop.service";
import { Icon } from "../../shared/components/icon/icon";

@Component({
  selector: "app-home",
  imports: [RouterLink, TranslocoPipe, Icon],
  templateUrl: "./home.html",
  styleUrl: "./home.css",
})
export class Home implements OnInit {
  shopService = inject(ShopService);

  ngOnInit(): void {
    // 13 and 14 add their calls here
  }
}
