import { Component, computed, inject, input, linkedSignal, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { CartService } from "../../../core/services/cart.service";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { QtyStepper } from "../../../shared/components/qty-stepper/qty-stepper";
import { Product } from "../../../shared/models/product";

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
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  // The product (name, price, photo, stock) and how many are in the cart
  product = input.required<Product>();
  quantity = input.required<number>();

  // The number in the stepper. It follows the cart, and goes back to it after an error
  shown = linkedSignal(() => this.quantity());

  // Never more than the stock, and 99 at most
  maxQuantity = computed(() => Math.min(this.product().quantityInStock, MAX_QUANTITY));

  // true while the cart is saved: the stepper and the bin wait
  saving = signal(false);

  // A new number in the stepper, or 0 from the bin
  save(quantity: number) {
    this.shown.set(quantity);
    this.saving.set(true);
    this.cartService.setQuantity(this.product().id, quantity).subscribe({
      next: () => this.saving.set(false),
      error: () => {
        this.saving.set(false);
        this.shown.set(this.quantity());
        this.toastService.exposeToastEvent(this.transloco.translate("product.cartError"), toastTypes.Error);
      },
    });
  }
}