import { Component, computed, signal } from "@angular/core";
import {
  ChipStatus,
  StatusChip,
} from "../../../shared/components/status-chip/status-chip";
import { Button } from "../../../shared/components/button/button";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { Icon } from "../../../shared/components/icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";

type FilterTypes = "all" | "inProgress" | "delivered" | "cancelled";

type OrderCard = {
  id: number;
  date: string;
  status: ChipStatus;
  itemCount: number;
  photos: string[];
  total: number;
};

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

  // TODO: fake data, Must be done on the back-end.
  orders: OrderCard[] = [
    {
      id: 1000,
      date: "2026-11-02",
      status: "Delivered",
      itemCount: 3,
      photos: [
        "images/products/beauty-red-lipstick.webp",
        "images/products/fragrances-dior-j-adore.webp",
        "images/products/mens-shirts-man-plaid-shirt.webp",
      ],
      total: 84.97,
    },
    {
      id: 1001,
      date: "2026-10-28",
      status: "Cancelled",
      itemCount: 1,
      photos: [
        "images/products/laptops-asus-zenbook-pro-dual-screen-laptop.webp",
      ],
      total: 1299.99,
    },
    {
      id: 1002,
      date: "2026-10-25",
      status: "PaymentFailed",
      itemCount: 3,
      photos: [
        "images/products/mens-shoes-sports-sneakers-off-white-red.webp",
        "images/products/kitchen-accessories-black-aluminium-cup.webp",
      ],
      total: 154.5,
    },
    {
      id: 1003,
      date: "2026-10-21",
      status: "PendingPayment",
      itemCount: 9,
      photos: [
        "images/products/groceries-lemon.webp",
        "images/products/groceries-red-onions.webp",
        "images/products/groceries-green-bell-pepper.webp",
        "images/products/groceries-chicken-meat.webp",
        "images/products/beauty-powder-canister.webp",
        "images/products/kitchen-accessories-egg-slicer.webp",
      ],
      total: 42.3,
    },
    {
      id: 1004,
      date: "2026-10-14",
      status: "Processing",
      itemCount: 2,
      photos: [
        "images/products/furniture-bedside-table-african-cherry.webp",
        "images/products/home-decoration-decoration-swing.webp",
      ],
      total: 329,
    },
    {
      id: 1005,
      date: "2026-09-30",
      status: "Refunded",
      itemCount: 1,
      photos: ["images/products/fragrances-chanel-coco-noir-eau-de.webp"],
      total: 129.99,
    },
    {
      id: 1006,
      date: "2026-09-12",
      status: "Shipped",
      itemCount: 6,
      photos: [
        "images/products/kitchen-accessories-hand-blender.webp",
        "images/products/kitchen-accessories-spice-rack.webp",
        "images/products/kitchen-accessories-mug-tree-stand.webp",
        "images/products/beauty-essence-mascara-lash-princess.webp",
        "images/products/beauty-eyeshadow-palette-with-mirror.webp",
      ],
      total: 212.4,
    },
  ];

  // TODO: order filter(my-order?status=all), Must be done on the back-end
  filteredOrders = computed(() => {
    return this.orders.filter((order) => {
      if (this.selectedFilter() === "all") return true;
      if (this.selectedFilter() === "delivered")
        return order.status === "Delivered";
      if (this.selectedFilter() === "cancelled")
        return order.status === "Cancelled" || order.status === "Refunded";
      if (this.selectedFilter() === "inProgress")
        return (
          order.status === "PendingPayment" ||
          order.status === "PaymentFailed" ||
          order.status === "Processing" ||
          order.status === "Shipped"
        );
      return false;
    });
  });
}
