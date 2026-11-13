import { Component, input } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { Product } from "../../../shared/models/product";

@Component({
  selector: "app-cart-item",
  imports: [CurrencyPipe, RouterLink],
  templateUrl: "./cart-item.html",
  styleUrl: "./cart-item.css",
})
export class CartItem {
  // The product (name, price, photo, stock) and how many are in the cart
  product = input.required<Product>();
  quantity = input.required<number>();
}