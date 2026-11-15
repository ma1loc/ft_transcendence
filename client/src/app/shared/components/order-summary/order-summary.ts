import { Component, input } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";

@Component({
  selector: "app-order-summary",
  imports: [CurrencyPipe, RouterLink, TranslocoPipe, Button, Icon],
  templateUrl: "./order-summary.html",
  styleUrl: "./order-summary.css",
})
export class OrderSummary {
  // How many items, and what they cost together. The page computes them
  count = input.required<number>();
  subtotal = input.required<number>();
}
