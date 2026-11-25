import { Component, computed, signal } from "@angular/core";
import { ChipStatus, StatusChip } from "../../../shared/components/status-chip/status-chip";
import { RouterLink } from "@angular/router";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { Icon } from "../../../shared/components/icon/icon";
import { Separator } from "../../../shared/directives/separator";
import { Button } from "../../../shared/components/button/button";
import { TranslocoPipe } from "@jsverse/transloco";

type toShip = "toShip" | "shipped" | "delivered" | "cancelled" | "all";

// Datatype of SaleRow
type SaleRow = {
  id: number;
  date: string;
  buyerName: string;
  itemCount: number;
  total: number;
  status: ChipStatus;
};

@Component({
  imports: [RouterLink, StatusChip, CurrencyPipe, DatePipe, Icon, Separator, Button, TranslocoPipe],
  selector: "app-sales",
  styleUrls: ["../style.css", "./sales.css"],
  templateUrl: "./sales.html",
})
export class Sales {
  selectedFilter = signal<toShip>("toShip");

  // TODO: fake data, Must be done on the back-end
  fakeData: SaleRow[] = [
    {
      id: 1,
      date: "2026-10-12",
      buyerName: "Omar Tazi",
      itemCount: 1,
      total: 49.99,
      status: "Cancelled",
    },
    {
      id: 2,
      date: "2026-10-18",
      buyerName: "Lina Haddad",
      itemCount: 2,
      total: 64.0,
      status: "Delivered",
    },
    {
      id: 3,
      date: "2026-10-22",
      buyerName: "Yassine Amrani",
      itemCount: 1,
      total: 320.0,
      status: "PaymentFailed",
    },
    {
      id: 4,
      date: "2026-10-27",
      buyerName: "Nadia Fassi",
      itemCount: 4,
      total: 88.5,
      status: "PendingPayment",
    },
    {
      id: 5,
      date: "2026-10-30",
      buyerName: "Sara Benali",
      itemCount: 3,
      total: 115.0,
      status: "Processing",
    },
    {
      id: 6,
      date: "2026-09-28",
      buyerName: "Karim Idrissi",
      itemCount: 2,
      total: 210.0,
      status: "Refunded",
    },
    {
      id: 7,
      date: "2026-10-25",
      buyerName: "Hamza Bennani",
      itemCount: 5,
      total: 142.75,
      status: "Shipped",
    },
  ];

  // TODO: filter(sales?status=Processing), Must be done on the back-end
  filteredSales = computed(() => {
    return this.fakeData.filter((sale) => {
      if (this.selectedFilter() === "all") return true;
      if (this.selectedFilter() === "toShip")
        return sale.status === "Processing";
      if (this.selectedFilter() === "shipped")
        return sale.status === "Shipped";
      if (this.selectedFilter() === "delivered")
        return sale.status === "Delivered";
      if (this.selectedFilter() === "cancelled")
        return sale.status === "Cancelled" || sale.status === "Refunded";
      return false;
    });
  });
}
