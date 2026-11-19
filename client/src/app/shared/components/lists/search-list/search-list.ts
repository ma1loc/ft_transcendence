import { Component, computed, forwardRef, input, signal } from "@angular/core";
import { FormsModule, NG_VALUE_ACCESSOR } from "@angular/forms";
import { ListBase } from "../list-base/list-base";
import { SingleList } from "../single-list/single-list";
import { SingleOption } from "../single-list/single-option";
import { InputField } from "../../../directives/input";
import { Icon } from "../../icon/icon";

@Component({
  selector: "app-search-list",
  imports: [FormsModule, SingleList, SingleOption, InputField, Icon],
  styleUrl: "./search-list.css",
  templateUrl: "./search-list.html",
  // Tells Angular forms: "this component is a value accessor", so
  // ngModel / formControlName can talk to it.
  providers: [
    {
      provide: NG_VALUE_ACCESSOR, 
      useExisting: forwardRef(() => SearchList), 
      multi: true 
    },
  ],
})
export class SearchList extends ListBase<string | null> {
  // The selected value (null = nothing selected).
  readonly value = signal<string | null>(null);

  // Input, required. All the rows (e.g. the shop's brands).
  options = input.required<string[]>();

  // Input, required. The placeholder of the search box (e.g. "Search types").
  search = input.required<string>();

  // Input. The words of the "Add" row (e.g. "Add a new brand"). No text: no
  // row, the user can only pick one of the options
  addLabel = input<string>();

  // What the user typed in the search box
  query = signal("");

  // The typed text without the spaces at its ends: what "Add" saves
  newValue = computed(() => this.query().trim());

  // The rows that match the search. "app" finds "Apple"
  shown = computed(() => {
    const query = this.newValue().toLowerCase();
    return this.options().filter((option) => option.toLowerCase().includes(query));
  });

  // The "Add" row: some text is typed, and no option is exactly that text
  // ("apple" is not added when "Apple" is in the list)
  canAdd = computed(() => {
    const query = this.newValue().toLowerCase();
    return !!this.addLabel() && query !== "" && !this.options().some((option) => option.toLowerCase() === query);
  });

  isSelected(option: unknown): boolean {
    return this.value() === option;
  }

  // A row was clicked: it becomes the value. setValue() (from ListBase) saves
  // it and tells the form. The search is emptied, so the full list shows next time.
  select(option: string) {
    this.query.set("");
    this.setValue(option);
  }

  // The "Add" row (or Enter in the search box): the typed text becomes the
  // value, even if no option has it
  add() {
    if (this.canAdd()) {
      this.select(this.newValue());
    }
  }
}