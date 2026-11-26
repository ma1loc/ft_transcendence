import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { CurrencyPipe } from "@angular/common";
import { TranslocoPipe } from "@jsverse/transloco";
import { Icon } from "../../../shared/components/icon/icon";
import { Button } from "../../../shared/components/button/button";
import { OrderService } from "../../../core/services/order.service";
import { AccountService } from "../../../core/services/account.service";
import { Order } from "../../../shared/models/order";

@Component({
  imports: [Icon, Button, RouterLink, CurrencyPipe, TranslocoPipe],
  selector: "app-checkout-success",
  styleUrl: "./checkout-success.css",
  templateUrl: "./checkout-success.html",
})
export class CheckoutSuccess implements OnInit {
  private route = inject(ActivatedRoute);
  private orderServ = inject(OrderService);
  accountServ = inject(AccountService);

  order = signal<Order | null>(null);

  // Stripe adds ?redirect_status=succeeded (or failed) when it sends the buyer back
  paid = signal(false);

  // "Aicha, Karim": the sellers who now prepare a package
  sellers = computed(() =>
    (this.order()?.sellerOrders ?? []).map((seller) => seller.sellerName).join(", "),
  );

  ngOnInit() {
    const params = this.route.snapshot.queryParamMap;
    this.paid.set(params.get("redirect_status") === "succeeded");

    const id = Number(params.get("orderId"));
    if (!id) return;
    this.orderServ.getOrder(id).subscribe({
      next: (order) => this.order.set(order),
    });
  }
}
