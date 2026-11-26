import {
  Component,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  viewChild,
} from "@angular/core";
import { languageService } from "../../../core/services/language.service";

@Component({
  selector: "app-menu",
  styleUrl: "./menu.css",
  templateUrl: "./menu.html",
  host: {
    "[class.align-start]": "align() === 'start'",
    "[class.align-full]": "align() === 'full'",
    "[class.fixed-panel]": "fixed()",
    "(document:keydown.escape)": "close()",
  },
})
export class Menu implements OnDestroy {
  private languageService = inject(languageService);

  // The side of the trigger the panel lines up with. "full": both sides,
  // the panel is as wide as the trigger (a field of a form)
  align = input<"start" | "end" | "full">("end");

  // true: a click inside the panel does not close it
  stayOpen = input(false);

  // true: the panel is "position: fixed" at its trigger, so a list that
  // scrolls can't cut it. It closes when the page or a list scrolls
  fixed = input(false);

  isOpen = signal(false);

  // The place of a fixed panel, in px from the window's top and end side
  top = signal<number | null>(null);
  end = signal<number | null>(null);

  private trigger = viewChild.required<ElementRef<HTMLElement>>("trigger");
  private panel = viewChild.required<ElementRef<HTMLElement>>("panel");

  // An arrow function: "this" stays the menu when the browser calls it
  private closeOnMove = () => this.close();

  toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen.set(true);

    if (this.fixed()) {
      this.placePanel();
      // true = the capture phase: a list's scroll does not bubble up
      document.addEventListener("scroll", this.closeOnMove, true);
      window.addEventListener("resize", this.closeOnMove);
    }
  }

  close() {
    this.isOpen.set(false);
    document.removeEventListener("scroll", this.closeOnMove, true);
    window.removeEventListener("resize", this.closeOnMove);
  }

  onPanelClick() {
    if (!this.stayOpen()) {
      this.close();
    }
  }

  ngOnDestroy() {
    this.close();
  }

  // Under the trigger, or above it when the window has no room under it.
  // Lined up with the trigger's end side (left in Arabic)
  private placePanel() {
    const gap = 4;
    const trigger = this.trigger().nativeElement;
    const button = trigger.getBoundingClientRect();
    const panel = this.panel().nativeElement;

    // Show the panel now, to measure its height
    panel.hidden = false;
    const height = panel.offsetHeight;

    const roomBelow = window.innerHeight - button.bottom - gap;
    if (roomBelow >= height) {
      this.top.set(button.bottom + gap);
    } else {
      this.top.set(Math.max(gap, button.top - gap - height));
    }

    if (this.languageService.dir() === "rtl") {
      this.end.set(button.left);
    } else {
      this.end.set(document.documentElement.clientWidth - button.right);
    }
  }
}