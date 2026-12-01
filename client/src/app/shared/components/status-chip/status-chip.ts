import { Component, computed, input } from "@angular/core";
import { Icon } from "../icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";

export type ChipStatus =
  "Pending"
  | "PendingPayment"
  | "Paid"
  | "PaymentFailed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Refunded";

const CHIPS = {
  Pending: {
    color: "active",
    icon: "inventory",
    label: "status.preparing",
  },
  PendingPayment: {
    color: "waiting",
    icon: "schedule",
    label: "status.waiting",
  },
  Paid: { color: "done", icon: "credit_card", label: "status.paid" },
  PaymentFailed: {
    color: "failed",
    icon: "error",
    label: "status.paymentFailed",
  },
  Processing: {
    color: "active",
    icon: "inventory",
    label: "status.preparing",
  },
  Shipped: { color: "active", icon: "local_shipping", label: "status.shipped" },
  Delivered: { color: "done", icon: "check_circle", label: "status.delivered" },
  Cancelled: { color: "closed", icon: "cancel", label: "status.cancelled" },
  Refunded: { color: "closed", icon: "credit_card", label: "status.refunded" },
};

@Component({
  imports: [Icon, TranslocoPipe],
  selector: "app-status-chip",
  styleUrl: "./status-chip.css",
  templateUrl: "./status-chip.html",
})
export class StatusChip {
  status = input.required<ChipStatus>();

  result = computed(() => {
    return CHIPS[this.status()];
  });
}
