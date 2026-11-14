import { Component, output } from "@angular/core";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { Separator } from "../../../../shared/directives/separator";
import { InputField } from "../../../../shared/directives/input";

@Component({
  imports: [Icon, Button, Separator, InputField],
  selector: "app-payment-step",
  styleUrls: ["../style.css", "./payment-step.css"],
  templateUrl: "./payment-step.html",
})
export class PaymentStep {
  next = output<number>();
  back = output<number>();
}
