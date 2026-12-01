import { Component, inject, input, output, signal } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { Separator } from "../../../../shared/directives/separator";
import { CurrencyPipe } from "@angular/common";
import { Alert } from "../../../../shared/components/alert/alert";
import { TranslocoPipe } from "@jsverse/transloco";
import { CartService } from "../../../../core/services/cart.service";
import { DeliveryMethod } from "../../../../shared/models/order";
import { DeliveryService } from "../../../../core/services/delivery.service";
import { ToastService, toastTypes } from "../../../../core/services/toast.service";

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
  deliveryMethods = signal<DeliveryMethod[]>([]);
  deliveryServ = inject(DeliveryService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  ngOnInit() {
    this.deliveryServ.getDeliveryMethods().subscribe({
      next: (res) => {
        this.deliveryMethods.set(res);
      },
    })
  }

  onSubmit() {
    if (this.selectedId() === null) {
      this.alert.set(true);
      return;
    }
    this.cartServ.setDeliveryMethod(this.selectedId()!).subscribe({
      next: () => this.next.emit(3),
      error: () =>
        this.toastService.exposeToastEvent(
          this.transloco.translate("product.cartError"),
          toastTypes.Error,
        ),
    });

  }
}
