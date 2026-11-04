import { Component, computed, inject, input } from "@angular/core";
import { Checkbox } from "../../directives/checkbox";
import { Radio } from "../../directives/radio";
import { ItemList } from "../item-list/item-list";
import { Icon } from "../icon/icon";

@Component({
  selector: "app-list-option",
  imports: [Checkbox, Radio, Icon],
  styleUrl: "./list-option.css",
  templateUrl: "./list-option.html",

})
export class ListOption {
  // The parent <app-item-list>. The option uses it to know the mode
  // (multiple or not), the radio name, if it's disabled, and to call
  // select() when clicked.
  list = inject(ItemList);

  // Input, required. The value this row stands for (e.g. "Angular").
  // It's what goes into the list's value when the row is selected.
  value = input.required<unknown>();

  // true if this row is selected. Recomputed automatically when the
  // list's value or this row's value changes. Bound to [checked].
  selected = computed(() => this.list.isSelected(this.value()));
}
