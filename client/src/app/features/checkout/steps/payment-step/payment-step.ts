import { Component, output } from "@angular/core";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { Separator } from "../../../../shared/directives/separator";
import { InputField } from "../../../../shared/directives/input";
import { TranslocoPipe } from "@jsverse/transloco";

@Component({
  imports: [Icon, Button, Separator, InputField, TranslocoPipe],
  selector: "app-payment-step",
  styleUrls: ["../style.css", "./payment-step.css"],
  templateUrl: "./payment-step.html",
})
export class PaymentStep {
  next = output<number>();
  back = output<number>();
}
