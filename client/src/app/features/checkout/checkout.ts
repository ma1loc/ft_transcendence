import { Component, computed, inject, signal } from "@angular/core";
import { AddressStep } from "./steps/address-step/address-step";
import { DeliveryStep } from "./steps/delivery-step/delivery-step";
import { PaymentStep } from "./steps/payment-step/payment-step";
import { ReviewStep } from "./steps/review-step/review-step";
import { Icon } from "../../shared/components/icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { CurrencyPipe } from "@angular/common";
import { CartService } from "../../core/services/cart.service";
import { Address } from "../../shared/models/user";
import { AccountService } from "../../core/services/account.service";

@Component({
  imports: [
    AddressStep,
    DeliveryStep,
    PaymentStep,
    ReviewStep,
    TranslocoPipe,
    CurrencyPipe,
    Icon,
  ],
  selector: "app-checkout",
  styleUrl: "./checkout.css",
  templateUrl: "./checkout.html",
})
export class Checkout {
  checkoutSteps = signal<number>(1);
  cartServ = inject(CartService);
  accountServ = inject(AccountService);

  count = this.cartServ.count;
  subtotal = computed(() =>
    (this.cartServ.cart()?.items ?? []).reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    ),
  );
}
