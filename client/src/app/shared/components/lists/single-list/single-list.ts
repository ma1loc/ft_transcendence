import { Component, forwardRef, signal } from "@angular/core";
import { NG_VALUE_ACCESSOR } from "@angular/forms";
import { ListBase } from "../list-base/list-base";

// Counter shared by all single lists on the page. Each new list takes the
// next number, so each list gets a different `name` (single-list-0, single-list-1…).
let nextId = 0;

@Component({
  selector: "app-single-list",
  styleUrl: "./single-list.css",
  template: "<ng-content/>",
  // Tells Angular forms: "this component is a value accessor", so
  // ngModel / formControlName can talk to it.
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SingleList), multi: true },
  ],
  // The rows are radios, so screen readers hear "radio group".
  host: { role: "radiogroup" },
})
export class SingleList extends ListBase<unknown> {
  // The selected value (null = nothing selected).
  readonly value = signal<unknown>(null);

  // The radios of one list share a name, so the browser groups them
  // (only one can be checked, arrow keys move between them).
  readonly name = `single-list-${nextId++}`;

  // Asked by each row: "am I the selected one?".
  isSelected(option: unknown): boolean {
    return this.value() === option;
  }

  // Called by a row when the user clicks it: it becomes the value.
  // setValue() (from ListBase) saves it and tells the form.
  select(option: unknown) {
    this.setValue(option);
  }
}
