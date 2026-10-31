import { Component, input } from "@angular/core";

type ButtonVariant = "outlined" | "filled";

@Component({
  selector: "button[appButton], a[appButton]",
  styleUrl: "./button.css",
  templateUrl: "./button.html",
  host: {
    "[class.filled]": "variant() === 'filled'",
  },
})
export class Button {
  // <button appButton>          -> "outlined"
  // <button appButton="filled"> -> "filled"
  variant = input<ButtonVariant, ButtonVariant | "">("outlined", {
    alias: "appButton",
    transform: (value) => value || "outlined",
  });
}