import { Component, signal } from "@angular/core";
import { AddressStep } from "./steps/address-step/address-step";
import { DeliveryStep } from "./steps/delivery-step/delivery-step";
import { PaymentStep } from "./steps/payment-step/payment-step";
import { ReviewStep } from "./steps/review-step/review-step";
import { Separator } from "../../shared/directives/separator";
import { Icon } from "../../shared/components/icon/icon";

@Component({
  imports: [AddressStep, DeliveryStep, PaymentStep, ReviewStep, Separator, Icon],
  selector: "app-checkout",
  styleUrl: "./checkout.css",
  templateUrl: "./checkout.html",
})
export class Checkout {
  checkoutSteps = signal<number>(1);
}
