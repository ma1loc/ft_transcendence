import { Component, input, model } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";

@Component({
  selector: "app-qty-stepper",
  imports: [TranslocoPipe, Icon, IconButton],
  templateUrl: "./qty-stepper.html",
  styleUrl: "./qty-stepper.css",
})
export class QtyStepper {
  // [(value)]="quantity": the parent gives the number and gets every change back
  value = model(1);
  min = input(1);
  max = input(99);

  // − and +: one step, never past min or max
  step(change: number) {
    this.value.set(this.clamp(this.value() + change));
  }

  // A typed number: whole, between min and max. Anything else goes back
  onChange(field: HTMLInputElement) {
    const typed = Math.round(Number(field.value));
    const next = field.value === "" || Number.isNaN(typed) ? this.value() : this.clamp(typed);
    this.value.set(next);
    // The field shows the number, even when it is the same as before
    field.value = String(next);
  }

  private clamp(value: number) {
    return Math.min(Math.max(value, this.min()), this.max());
  }
}
