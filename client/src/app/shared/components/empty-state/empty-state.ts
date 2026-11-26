import { Component, input, output } from "@angular/core";
import { Icon } from "../icon/icon";
import { Button } from "../button/button";

@Component({
  selector: "app-empty-state",
  imports: [Icon, Button],
  templateUrl: "./empty-state.html",
  styleUrl: "./empty-state.css",
})
export class EmptyState {
  // The texts come translated from the parent
  icon = input.required<string>();
  message = input.required<string>();
  description = input("");
  // No text: no button
  actionText = input("");

  // The parent says what the button does
  action = output<void>();

  onAction() {
    this.action.emit();
  }
}