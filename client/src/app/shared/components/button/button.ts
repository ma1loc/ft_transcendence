import { booleanAttribute, Component, input } from "@angular/core";
import { Icon } from "../icon/icon";

type ButtonVariant = "outlined" | "filled" | "soft" | "text" | "danger";

@Component({
  selector: "button[appButton], a[appButton]",
  styleUrl: "./button.css",
  templateUrl: "./button.html",
  host: {
    "[class.filled]": "variant() === 'filled'",
    "[class.soft]": "variant() === 'soft'",
    "[class.text]": "variant() === 'text'",
    "[class.danger]": "variant() === 'danger'",
    "[attr.disabled]": "loading() || disabled() || null",
    "[attr.aria-busy]": "loading()",
  },
  imports: [Icon],
})
export class Button {
  // <button appButton>          -> "outlined"
  // <button appButton="filled"> -> "filled"
  // <button appButton="soft">   -> "soft"
  // <button appButton="text">   -> "text"
  // ...
  variant = input<ButtonVariant, ButtonVariant | "">("outlined", {
    alias: "appButton",
    transform: (value) => value || "outlined",
  });
  loading = input(false, { transform: booleanAttribute });
  disabled = input(false, { transform: booleanAttribute });
}
