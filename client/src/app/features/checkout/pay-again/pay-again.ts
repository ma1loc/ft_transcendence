import { Component, computed, inject, signal } from "@angular/core";
import { Icon } from "../../../shared/components/icon/icon";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { Separator } from "../../../shared/directives/separator";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { OrderService } from "../../../core/services/order.service";
import { StripeService } from "../../../core/services/stripe.service";
import { Order } from "../../../shared/models/order";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";
import { StripeElements } from "@stripe/stripe-js";
import { CurrencyPipe } from "@angular/common";

@Component({
  imports: [Icon, TranslocoPipe, Button, Separator, CurrencyPipe],
  selector: "app-pay-again",
  styleUrls: ["../steps/style.css", "../checkout.css", "./pay-again.css"],
  templateUrl: "./pay-again.html",
})
export class PayAgain {

  isLoading = signal<boolean>(false);
  paymentReady = signal(false);
  stripeUnavailable = signal(false);
  route = inject(ActivatedRoute);
  orderServ = inject(OrderService);
  stripeServ = inject(StripeService);
  themeServ = inject(ThemeToggleService);
  router = inject(Router);
  toastServ = inject(ToastService);
  translocoServ = inject(TranslocoService);
  elements?: StripeElements;

  order = signal<Order | null>(null);
  clientSecret = "";

  /*
    because the order it's already created will skip createOrder on
    the payment process.
  */
  async ngOnInit() {
    const id: number = Number(this.route.snapshot.paramMap.get("id"));

    this.orderServ.getOrder(id).subscribe({
      next: (res) => this.order.set(res),
    });

    const stripe = await this.stripeServ.stripe;
    if (!stripe) {
      this.stripeUnavailable.set(true);
      return;
    }

    // a fresh payment for the same order(clientSecret)
    this.orderServ.startPayment(id).subscribe({
      next: (res) => {
        this.clientSecret = res.clientSecret;
        this.elements = stripe.elements({
          appearance: { theme: this.themeServ.theme ? "night" : "stripe" }, clientSecret: this.clientSecret
        });
        this.elements.create("payment", { wallets: { applePay: "never", googlePay: "never" } }).mount("#payment-element");
        this.paymentReady.set(true);
      },
      error: () => {
        this.toastServ.exposeToastEvent(
          this.translocoServ.translate("checkout.payAgain.cannotPay"),
          toastTypes.Error,
        );
        this.router.navigate(["/account/my-orders"]);
      },
    });
  }

  quantity = computed(() => {
    return (this.order()?.sellerOrders ?? [])
      .flatMap((seller) => seller.items)
      .reduce((sum, item) => sum + item.quantity, 0);
  });

  async payAgain() {
    const elements = this.elements;
    const stripe = await this.stripeServ.stripe;
    if (!stripe || !elements) return;
    this.isLoading.set(true);
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/checkout/success?orderId=" + this.order()?.id,
      },
    });

    if (result.error) {
      this.isLoading.set(false);
    }
  }
}
