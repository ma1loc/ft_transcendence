import { Component, input, signal } from "@angular/core";

@Component({
  selector: "app-menu",
  styleUrl: "./menu.css",
  templateUrl: "./menu.html",
  host: {
    "[class.align-start]": "align() === 'start'",
    "[class.align-full]": "align() === 'full'",
    "(document:keydown.escape)": "close()",
  },
})
export class Menu {
  // The side of the trigger the panel lines up with. "full": both sides,
  // the panel is as wide as the trigger (a field of a form)
  align = input<"start" | "end" | "full">("end");

  // true: a click inside the panel does not close it
  stayOpen = input(false);

  isOpen = signal(false);

  toggle() {
    this.isOpen.update((isOpen) => !isOpen);
  }

  close() {
    this.isOpen.set(false);
  }

  onPanelClick() {
    if (!this.stayOpen()) {
      this.close();
    }
  }
}
