import { Component, computed, inject, signal } from "@angular/core";
import {
  ChipStatus,
  StatusChip,
} from "../../../shared/components/status-chip/status-chip";
import { Button } from "../../../shared/components/button/button";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { Icon } from "../../../shared/components/icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { OrderService } from "../../../core/services/order.service";
import { Order } from "../../../shared/models/order";

type FilterTypes = "all" | "inProgress" | "delivered" | "cancelled";

@Component({
  imports: [
    StatusChip,
    DatePipe,
    CurrencyPipe,
    RouterLink,
    Button,
    Icon,
    TranslocoPipe,
  ],
  selector: "app-my-orders",
  styleUrls: ["../style.css", "./my-orders.css"],
  templateUrl: "./my-orders.html",
})
export class MyOrders {
  selectedFilter = signal<FilterTypes>("all");
  orderServ = inject(OrderService);
  orders = signal<Order[]>([]);

  constructor() {
    this.orderServ.getOrders(1, 20).subscribe({
      next: (res) => {
        this.orders.set(res.items);
      }
    })
  }

  // TODO: order filter(my-order?status=all), Must be done on the back-end
  filteredOrders = computed(() => {
    return this.orders().filter((order) => {
      if (this.selectedFilter() === "all") return true;
      if (this.selectedFilter() === "delivered")
        return order.sellerOrders.every((s) => s.fulfillmentStatus === "Delivered");
      if (this.selectedFilter() === "cancelled")
        return order.status === "Cancelled" || order.status === "Refunded";
      if (this.selectedFilter() === "inProgress")
        return (
          order.status === "PendingPayment" ||
          order.status === "PaymentFailed" ||
          order.status === "Paid"
        );
      return false;
    });
  });
}
