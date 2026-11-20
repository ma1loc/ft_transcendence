import { Component } from "@angular/core";
import { StatusChip } from "../../../shared/components/status-chip/status-chip";

@Component({
  imports: [StatusChip],
  selector: "app-my-orders",
  styleUrl: "./my-orders.css",
  templateUrl: "./my-orders.html",
})
export class MyOrders {}
