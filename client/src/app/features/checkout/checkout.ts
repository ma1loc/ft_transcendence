import { Component, computed, effect, inject, signal } from "@angular/core";
import { AddressStep } from "./steps/address-step/address-step";
import {
  DeliveryMethod,
  DeliveryStep,
} from "./steps/delivery-step/delivery-step";
import { PaymentStep } from "./steps/payment-step/payment-step";
import { ReviewStep } from "./steps/review-step/review-step";
import { Icon } from "../../shared/components/icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { CurrencyPipe } from "@angular/common";
import { CartService } from "../../core/services/cart.service";
import { AccountService } from "../../core/services/account.service";

@Component({
  imports: [
    AddressStep,
    PaymentStep,
    ReviewStep,
    TranslocoPipe,
    CurrencyPipe,
    Icon,
    DeliveryStep,
  ],
  selector: "app-checkout",
  styleUrl: "./checkout.css",
  templateUrl: "./checkout.html",
})
export class Checkout {
  checkoutSteps = signal<number>(1);
  cartServ = inject(CartService);
  accountServ = inject(AccountService);
  clientDeliveryMethod = signal<DeliveryMethod | null>(null);
  steps = ["address", "delivery", "payment", "review"];

  constructor() {
    effect(() => {
      this.checkoutSteps(); // run again every time the step changes
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  count = this.cartServ.count;
  subtotal = computed(() =>
    (this.cartServ.cart()?.items ?? []).reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    ),
  );

  total = computed(
    () => this.subtotal() + (this.clientDeliveryMethod()?.price ?? 0),
  );
}
