import { Component, output } from "@angular/core";

@Component({
  imports: [],
  selector: "app-payment-step",
  styleUrl: "./payment-step.css",
  templateUrl: "./payment-step.html",
})
export class PaymentStep {
  next = output<number>();
  back = output<number>();
}
