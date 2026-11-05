import { Component, computed, inject, input } from "@angular/core";
import { Checkbox } from "../../../directives/checkbox";
import { MultiList } from "./multi-list";

@Component({
  selector: "app-multi-option",
  imports: [Checkbox],
  styleUrl: "./multi-option.css",
  templateUrl: "./multi-option.html",
})
export class MultiOption {
  // The parent <app-multi-list>: gives the disabled state and toggle().
  list = inject(MultiList);

  // Input, required. The value this row stands for (e.g. "Apple").
  value = input.required<unknown>();

  // true if this row's value is in the list's array. Bound to [checked].
  selected = computed(() => this.list.isSelected(this.value()));
}