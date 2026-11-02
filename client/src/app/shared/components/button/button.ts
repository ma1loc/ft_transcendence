import { Component, input } from "@angular/core";

type ButtonVariant = "outlined" | "filled" | "soft-outlines" | "none";

@Component({
  selector: "button[appButton], a[appButton]",
  styleUrl: "./button.css",
  templateUrl: "./button.html",
  host: {
    "[class.filled]": "variant() === 'filled'",
    "[class.soft-outlines]": "variant() === 'soft-outlines'",
    "[class.none]": "variant() === 'none'",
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