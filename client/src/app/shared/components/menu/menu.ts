import { Component, input, signal } from "@angular/core";

@Component({
  selector: "app-menu",
  styleUrl: "./menu.css",
  templateUrl: "./menu.html",
  host: {
    "[class.align-start]": "align() === 'start'",
    "(document:keydown.escape)": "close()",
  },
})
export class Menu {
  // The side of the trigger the panel lines up with.
  align = input<"start" | "end">("end");

  isOpen = signal(false);

  toggle() {
    this.isOpen.update((isOpen) => !isOpen);
  }

  close() {
    this.isOpen.set(false);
  }
}
