import { Component, forwardRef, signal } from "@angular/core";
import { NG_VALUE_ACCESSOR } from "@angular/forms";
import { ListBase } from "../list-base/list-base";

@Component({
  selector: "app-multi-list",
  styleUrl: "./multi-list.css",
  template: "<ng-content/>",
  // Tells Angular forms: "this component is a value accessor", so
  // ngModel / formControlName can talk to it.
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MultiList), multi: true },
  ],
  // A group of checkboxes, for screen readers.
  host: { role: "group" },
})
export class MultiList extends ListBase<unknown[]> {
  // The selected values. Always an array (empty = nothing selected).
  readonly value = signal<unknown[]>([]);

  // Asked by each row: "am I in the array?".
  isSelected(option: unknown): boolean {
    return this.value().includes(option);
  }

  // Called by a row when the user clicks it.
  // Removes the option if it's there, adds it if not.
  // Always a NEW array, so Angular sees the change.
  toggle(option: unknown) {
    const current = this.value();
    this.setValue(
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
  }

  // Replaces ListBase's writeValue. The first value can be null (ngModel
  // starts empty), so anything that isn't an array becomes [].
  // Then the parent's version stores it.
  override writeValue(value: unknown) {
    super.writeValue(Array.isArray(value) ? value : []);
  }
}