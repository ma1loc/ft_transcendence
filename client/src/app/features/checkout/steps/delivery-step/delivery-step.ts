import { Component, output } from "@angular/core";

@Component({
  imports: [],
  selector: "app-delivery-step",
  styleUrl: "./delivery-step.css",
  templateUrl: "./delivery-step.html",
})
export class DeliveryStep {
  next = output<number>();
  back = output<number>();
}
