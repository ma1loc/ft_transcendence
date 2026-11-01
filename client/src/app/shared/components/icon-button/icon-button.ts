import { Component, input } from "@angular/core";

@Component({
  selector: "button[appIconButton], a[appIconButton]",
  styleUrl: "./icon-button.css",
  templateUrl: "./icon-button.html",
})
export class IconButton {
  badge = input<string | number | null>(null);
}