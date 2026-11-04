import { Component, input } from "@angular/core";

type ButtonVariant = "outlined" | "filled" | "soft" | "none";

@Component({
  selector: "button[appButton], a[appButton]",
  styleUrl: "./button.css",
  templateUrl: "./button.html",
  host: {
    "[class.filled]": "variant() === 'filled'",
    "[class.soft]": "variant() === 'soft'",
    "[class.none]": "variant() === 'none'",
  },
})
export class Button {
  // <button appButton>          -> "outlined"
  // <button appButton="filled"> -> "filled"
  // <button appButton="soft"> -> "soft"
  variant = input<ButtonVariant, ButtonVariant | "">("outlined", {
    alias: "appButton",
    transform: (value) => value || "outlined",
  });
}
