import { Component, output } from "@angular/core";

@Component({
  imports: [],
  selector: "app-address-step",
  styleUrl: "./address-step.css",
  templateUrl: "./address-step.html",
})
export class AddressStep {
	next = output<number>();

}
