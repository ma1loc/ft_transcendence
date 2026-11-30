import { Component, computed, inject, signal } from "@angular/core";
import {
  ChipStatus,
  StatusChip,
} from "../../../shared/components/status-chip/status-chip";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterLink, ActivatedRoute } from "@angular/router";
import { Avatar } from "../../../shared/components/avatar/avatar";
import { Separator } from "../../../shared/directives/separator";
import { OrderService } from "../../../core/services/order.service";
import { DeliveryMethod, Order } from "../../../shared/models/order";
import { DeliveryService } from "../../../core/services/delivery.service";
import { SignalrService } from "../../../core/services/signalr.service";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

@Component({
  imports: [
    Button,
    Icon,
    StatusChip,
    CurrencyPipe,
    TranslocoPipe,
    RouterLink,
    DatePipe,
    Avatar,
    Separator
  ],
  selector: "app-order-details",
  styleUrls: ["../style.css", "./order-details.css"],
  templateUrl: "./order-details.html",
})
export class OrderDetails {
  private route = inject(ActivatedRoute);
  orderServ = inject(OrderService);
  deliveryServ = inject(DeliveryService);
  private signalrService = inject(SignalrService);
  myOrder = signal<Order | null>(null);
  deliveryMethods = signal<DeliveryMethod[]>([]);
  private id = Number(this.route.snapshot.paramMap.get("id"));

  constructor() {
    this.loadOrder();

    // This order changed (paid, shipped...): load it again
    this.signalrService.orderUpdated
      .pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event.id === this.id) {
          this.loadOrder();
        }
      });

    // Back after a lost connection: the status may be old
    this.signalrService.reconnected
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.loadOrder());

    this.deliveryServ.getDeliveryMethods().subscribe(
      {
        next: (res) => { this.deliveryMethods.set(res); }
      }
    )
  }

  private loadOrder() {
    this.orderServ
      .getOrder(this.id)
      .subscribe({
        next: (res) => this.myOrder.set(res),
      });
  }

  deliveryMethod = computed(() => {
    return this.deliveryMethods().find((method) => {
      return method.id === this.myOrder()?.deliveryMethodId
    })
  })

  timelineProgress = ["Paid",
    "Preparing",
    "Shipped",
    "Delivered"];

  itemsCounter() {
    let counter = 0;
    const order = this.myOrder();
    if (!order) return 0;
    for (const pkg of order.sellerOrders) {
      for (const item of pkg.items)
        counter += item.quantity;
    }
    return (counter);
  }

  stepOf(status: ChipStatus) {
    switch (status) {
      case "Pending": {
        return 1;
      }
      case "Processing": {
        return 2;
      }
      case "Shipped": {
        return 3;
      }
      case "Delivered": {
        return 4;
      }
      default: {
        return 0;
      }
    }
  }
}
