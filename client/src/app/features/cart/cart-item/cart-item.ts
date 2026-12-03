import { Component, computed, inject, input, linkedSignal, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { finalize } from "rxjs";
import { CartService } from "../../../core/services/cart.service";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { QtyStepper } from "../../../shared/components/qty-stepper/qty-stepper";
import { CartItem as CartItemModel } from "../../../shared/models/cart";

// The API takes 1 to 99 of one product
const MAX_QUANTITY = 99;

@Component({
  selector: "app-cart-item",
  imports: [CurrencyPipe, RouterLink, TranslocoPipe, Icon, IconButton, QtyStepper],
  templateUrl: "./cart-item.html",
  styleUrl: "./cart-item.css",
})
export class CartItem {
  private cartService = inject(CartService);

  // The cart line returned by the API (name, price, photo, quantity, stock, status)
  item = input.required<CartItemModel>();

  // The number in the stepper. It follows the cart, and goes back to it after an error
  shown = linkedSignal(() => this.item().quantity);

  // Never more than the available stock, and 99 at most
  maxQuantity = computed(() => Math.max(1, Math.min(this.item().availableQuantity, MAX_QUANTITY)));

  // true while the cart is saved: the stepper and the bin wait
  saving = signal(false);

  // A new number in the stepper, or 0 from the bin
  save(quantity: number) {
    this.shown.set(quantity);
    this.saving.set(true);
    const request =
      quantity === 0
        ? this.cartService.remove(this.item().productId)
        : this.cartService.setQuantity(this.item().productId, quantity);
    request
      .pipe(
        finalize(() => {
          this.shown.set(this.item().quantity);
          this.saving.set(false);
        }),
      )
      .subscribe();
  }
}
