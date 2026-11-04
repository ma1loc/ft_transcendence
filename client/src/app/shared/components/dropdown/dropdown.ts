import { Component, input, output } from "@angular/core";
import { SelectField } from "../../directives/select";
import { Icon } from "../icon/icon";

export interface DropdownOption {
  value: string | number;
  label: string;
}

@Component({
  selector: "app-dropdown",
  imports: [SelectField, Icon],
  styleUrl: "./dropdown.css",
  templateUrl: "./dropdown.html",
})
export class Dropdown {
  options = input.required<DropdownOption[]>();
  value = input<string | number | null>(null);
  label = input.required<string>();

  valueChange = output<string | number>();

  change(event: Event) {
    const index = (event.target as HTMLSelectElement).selectedIndex;
    this.valueChange.emit(this.options()[index].value);
  }
}
