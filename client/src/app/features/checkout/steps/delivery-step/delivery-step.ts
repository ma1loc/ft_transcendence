import { Component, inject, input, output, signal } from "@angular/core";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { Separator } from "../../../../shared/directives/separator";
import { CurrencyPipe } from "@angular/common";
import { Alert } from "../../../../shared/components/alert/alert";
import { TranslocoPipe } from "@jsverse/transloco";
import { CartService } from "../../../../core/services/cart.service";

export type DeliveryMethod = {
  id: number;
  name: string;
  carrier: string;
  time: string;
  price: number;
};

@Component({
  imports: [Icon, Button, Separator, CurrencyPipe, Alert, TranslocoPipe],
  selector: "app-delivery-step",
  styleUrls: ["../style.css", "./delivery-step.css"],
  templateUrl: "./delivery-step.html",
})
export class DeliveryStep {
  next = output<number>();
  back = output<number>();
  deliveryMethod = output<DeliveryMethod>();
  selectedId = input<number | null>(null);
  alert = signal<boolean>(false);
  cartServ = inject(CartService);

  // TODO: RM hardcoded delivery stat
  deliveryMethods: DeliveryMethod[] = [
    { id: 1, name: "Fastest", carrier: "UPS1", time: "1–2 days", price: 10 },
    {
      id: 2,
      name: "Within 5 days",
      carrier: "UPS2",
      time: "2–5 days",
      price: 5,
    },
    {
      id: 3,
      name: "Slower, cheaper",
      carrier: "UPS3",
      time: "5–10 days",
      price: 2,
    },
    { id: 4, name: "Free", carrier: "", time: "1–2 weeks", price: 0 },
  ];

  onSubmit() {
    if (this.selectedId() === null) {
      this.alert.set(true);
      return;
    }
    this.cartServ.setDeliveryMethod(this.selectedId()!).subscribe({
      next: () => this.next.emit(3),
    });

  }
}
