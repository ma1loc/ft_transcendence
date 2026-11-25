import { Component } from "@angular/core";
import { Sale } from "../../../shared/models/order";
import { Icon } from "../../../shared/components/icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { Button } from "../../../shared/components/button/button";
import { Separator } from "../../../shared/directives/separator";
import { StatusChip } from "../../../shared/components/status-chip/status-chip";

@Component({
  imports: [Icon, TranslocoPipe, CurrencyPipe, DatePipe, RouterLink, Button, Separator, StatusChip],
  selector: "app-sale-details",
  styleUrls: ["../style.css", "./sale-details.css"],
  templateUrl: "./sale-details.html",
})
export class SaleDetails {
  // TODO: fake data, replace with GET /api/orders/sales/{id} when it exists.
  sale: Sale = {
    id: 17,
    orderId: 1042,
    paidAt: "2026-10-30T14:12:00Z",
    status: "Processing",
    buyerName: "Sara Benali",
    shippingAddress: {
      fullName: "Sara Benali",
      line1: "12 Rue Ibn Battouta",
      city: "Casablanca",
      state: "Casablanca-Settat",
      postalCode: "20250",
      country: "MA",
    },
    deliveryMethodName: "UPS2",
    items: [
      {
        id: 1,
        productId: 12,
        productName: "Apple AirPods Max",
        pictureUrl: "/images/products/mobile-accessories-apple-airpods-max-silver.webp",
        unitPrice: 79,
        quantity: 1,
        lineTotal: 79,
      },
      {
        id: 2,
        productId: 34,
        productName: "Leather bag",
        pictureUrl: "/images/products/womens-bags-heshe-women-s-leather-bag.webp",
        unitPrice: 18,
        quantity: 2,
        lineTotal: 36,
      },
    ],
    subtotal: 115,
  };
}
