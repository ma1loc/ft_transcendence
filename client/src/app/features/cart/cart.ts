import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { CartService } from "../../core/services/cart.service";

@Component({
  selector: "app-cart",
  imports: [TranslocoPipe],
  templateUrl: "./cart.html",
  styleUrl: "./cart.css",
})
export class Cart {
  cartService = inject(CartService);
}