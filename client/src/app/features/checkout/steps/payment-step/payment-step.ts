import { Component, effect, inject, input, OnInit, output } from "@angular/core";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { Separator } from "../../../../shared/directives/separator";
import { TranslocoPipe } from "@jsverse/transloco";
import { OrderService } from "../../../../core/services/order.service";
import { AccountService } from "../../../../core/services/account.service";
import { StripeElements } from "@stripe/stripe-js";
import { StripeService } from "../../../../core/services/stripe.service";
import { Address } from "../../../../shared/models/user";
import { ThemeToggleService } from "../../../../core/services/theme-toggle.service";

@Component({
  imports: [Icon, Button, Separator, TranslocoPipe],
  selector: "app-payment-step",
  styleUrls: ["../style.css", "./payment-step.css"],
  templateUrl: "./payment-step.html",
})
export class PaymentStep implements OnInit {
  orderServ = inject(OrderService);
  accountServ = inject(AccountService);
  stripeServ = inject(StripeService);
  themeServ = inject(ThemeToggleService);

  next = output<number>();
  back = output<number>();
  failed = output<void>();
  total = input<number>(0);
  checkoutId = input<string>("");
  address = input<Address | null>(null);
  elements?: StripeElements;

  // TODO: what is it for, what is done????
  // constructor() {
  //   effect(() => {
  //     const amount = Math.round(this.total() * 100);
  //     if (amount > 0)
  //       this.elements?.update({ amount });
  //   })
  // }
  constructor() {
    // the amount follows the total
    effect(() => {
      const amount = Math.round(this.total() * 100);
      if (amount > 0) this.elements?.update({ amount });
    });

    // the Stripe form follows the light/dark theme
    effect(() => {
      const theme = this.themeServ.themeToggle() ? "night" : "stripe";
      this.elements?.update({ appearance: { theme } });
    });
  }

  // TODO: what is it for, what is done?????
  async ngOnInit() {
    const stripe = await this.stripeServ.stripe;
    this.elements = stripe!.elements({
      mode: "payment", amount: Math.round(this.total() * 100) || 100,
      currency: "mad", appearance: { theme: this.themeServ.theme ? "night" : "stripe" }
    });
    this.elements.create("payment", { wallets: { applePay: "never", googlePay: "never" } }).mount("#payment-element");
  }

  /*  TODO:
      what and how and why after the successfully paid prodect i see ths url like this:
      - https://localhost:4200/checkout/success?orderId=22&payment_intent=pi_3UfkQ42QwJBJpzsx0EzitDhN&payment_intent_client_secret=pi_3UfkQ42QwJBJpzsx0EzitDhN_secret_DtV2Zs4CMCvUepsfm2LubsCpo&redirect_status=succeeded
  */
  async pay() {

    const stripe = await this.stripeServ.stripe;
    const result = await this.elements?.submit();

    if (result?.error) {
      this.failed.emit();
      return;
    }

    this.orderServ.createOrder(this.checkoutId(), this.address()!).subscribe(
      {
        next: (order) => {
          this.orderServ.startPayment(order.id).subscribe({
            next: async (res) => {
              const payment = await stripe!.confirmPayment({
                elements: this.elements!,
                clientSecret: res.clientSecret,
                confirmParams: { return_url: window.location.origin + "/checkout/success?orderId=" + order.id },
              });
              if (payment.error) { this.failed.emit() }
            },
            error: () => this.failed.emit()
          })
        },
        error: () => this.failed.emit()
      }
    );
  }
}
