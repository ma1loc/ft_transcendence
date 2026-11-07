import { Component, computed, inject, input } from "@angular/core";
import { Radio } from "../../../directives/radio";
import { Icon } from "../../icon/icon";
import { SingleList } from "./single-list";

@Component({
  selector: "app-single-option",
  imports: [Radio, Icon],
  styleUrl: "./single-option.css",
  templateUrl: "./single-option.html",
})
export class SingleOption {
  // The parent <app-single-list>: gives the radio name, the disabled
  // state, and select().
  list = inject(SingleList);

  // Input, required. The value this row stands for (e.g. "en").
  value = input.required<unknown>();

  // true if this row is the selected one. Bound to [checked]; the CSS
  // shows the check when the radio is checked.
  selected = computed(() => this.list.isSelected(this.value()));
}

