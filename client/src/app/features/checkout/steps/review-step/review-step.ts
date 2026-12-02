import { Component, input, output, signal } from "@angular/core";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { Separator } from "../../../../shared/directives/separator";
import { RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { Address } from "../../../../shared/models/user";
import { CurrencyPipe } from "@angular/common";
import { DeliveryMethod } from "../../../../shared/models/order";

@Component({
  imports: [Icon, Button, Separator, RouterLink, TranslocoPipe, CurrencyPipe],
  selector: "app-review-step",
  styleUrls: ["../style.css", "./review-step.css"],
  templateUrl: "./review-step.html",
})
export class ReviewStep {
  back = output<number>();
  goTo = output<number>();
  pay = output<void>();

  address = input<Address | null>(null);
  delivery = input<DeliveryMethod | null>(null);
  total = input<number>(0);
  count = input<number>(0);

  isLoading = input<boolean>(false);
}
