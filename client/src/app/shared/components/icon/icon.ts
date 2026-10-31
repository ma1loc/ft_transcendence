import { Component, computed, input } from "@angular/core";

@Component({
  selector: "app-icon",
  styleUrl: "./icon.css",
  template: "",
  host: {
    "aria-hidden": "true",
    "[style.mask-image]": "url()",
  },
})
export class Icon {
  name = input.required<string>();

  url = computed(() => `url(/icons/${this.name()}.svg)`);
}