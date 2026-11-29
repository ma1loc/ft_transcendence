import { Component, effect, inject, signal } from "@angular/core";
import { StatusChip } from "../../../shared/components/status-chip/status-chip";
import { Button } from "../../../shared/components/button/button";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { Icon } from "../../../shared/components/icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { OrderService } from "../../../core/services/order.service";
import { Order, OrderCounts } from "../../../shared/models/order";
import { EmptyState } from "../../../shared/components/empty-state/empty-state";
import { Paginator } from "../../../shared/components/paginator/paginator";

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
    EmptyState,
    Paginator
  ],
   
  selector: "app-my-orders",
  styleUrls: ["../style.css", "./my-orders.css"],
  templateUrl: "./my-orders.html",
})
export class MyOrders {
  selectedFilter = signal<FilterTypes>("all");
  orderServ = inject(OrderService);
  orders = signal<Order[]>([]);
  counts = signal<OrderCounts | null>(null);
  page = signal<number>(0);
  pageSize = signal<number>(10);
  totalOrders = signal<number>(0);

  constructor() {
    effect(() => {
      this.orderServ.getOrders(this.page() + 1, this.pageSize(), this.selectedFilter()).subscribe({
        next: (res) => {
          this.orders.set(res.data);
          this.totalOrders.set(res.count);
        }
      })
    })
    this.orderServ.getCount().subscribe({
      next: (res) => {
        this.counts.set(res);
      }
    })
  }
}
