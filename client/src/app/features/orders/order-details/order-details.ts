import { Component, inject } from "@angular/core";
import {
  ChipStatus,
  StatusChip,
} from "../../../shared/components/status-chip/status-chip";
import { Address } from "../../../shared/models/user";
import { AccountService } from "../../../core/services/account.service";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterLink } from "@angular/router";
import { Avatar } from "../../../shared/components/avatar/avatar";
import { Separator } from "../../../shared/directives/separator";

type OrderItem = {
  name: string;
  photo: string;
  quantity: number;
  unitPrice: number;
};

type OrderPackage = {
  sellerName: string;
  city: string;
  status: ChipStatus;
  items: OrderItem[];
};

type OrderDetail = {
  id: number;
  date: string;
  packages: OrderPackage[];
  deliveryName: string;
  deliveryPrice: number;
  total: number;
  address: Address | null;
};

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
  accountServ = inject(AccountService);

  // TODO: RM fake data when API is ready.
  myOrder: OrderDetail = {
    id: 1001,
    date: "2026-10-30",
    packages: [
      {
        sellerName: "ma1loc",
        city: "casa",
        status: "Processing",
        items: [
          {
            name: "IPhone 6",
            photo: "/images/products/smartphones-iphone-6.webp",
            quantity: 1,
            unitPrice: 300,
          },
        ],
      },
      {
        sellerName: "ca1loc",
        city: "rabat",
        status: "Shipped",
        items: [
          {
            name: "IPhone X",
            photo: "/images/products/smartphones-iphone-x.webp",
            quantity: 1,
            unitPrice: 450,
          },
          {
            name: "IPhone 3",
            photo: "/images/products/smartphones-iphone-13-pro.webp",
            quantity: 1,
            unitPrice: 600,
          },
        ],
      },
    ],
    deliveryName: "UPS",
    deliveryPrice: 5,
    total: 300 + 450 + 600 + 5,
    address: {
      fullName: "youness",
      city: "case",
      country: "MA",
      line1: "casa, hey molay rachide",
      postalCode: "30000",
      state: "",
    },
  };

  timelineProgress = ["Paid",
    "Preparing",
    "Shipped",
    "Delivered"];

  itemsTotalPrice(quantity: number, unitPrice: number) {
    return unitPrice * quantity;
  }

  itemsCounter() {
    let counter = 0;
    for (const pkg of this.myOrder.packages) {
      for (const item of pkg.items)
        counter += item.quantity;
    }
    return (counter);
  }

  stepOf(status: ChipStatus) {
    switch (status) {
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
