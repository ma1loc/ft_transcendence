import { booleanAttribute, Component, forwardRef, input, signal } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";

// Counter shared by all lists on the page. Each new list takes the next
// number, so each list gets a different `name` (item-list-0, item-list-1…).
let nextId = 0;

@Component({
  selector: "app-item-list",
  styleUrl: "./item-list.css",
  template: "<ng-content/>",
  // Tells Angular forms: "this component is a value accessor", so
  // ngModel / formControlName can talk to it.
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ItemList), multi: true },
  ],
  host: {
    // Sets role="group" (checkboxes) or role="radiogroup" (radios) on
    // <app-item-list>, for screen readers.
    "[attr.role]": "multiple() ? 'group' : 'radiogroup'",
  },
})
export class ItemList implements ControlValueAccessor {
  // Input. true = checkboxes and the value is an array.
  // false (default) = radios and the value is one value.
  // booleanAttribute lets you write just `multiple` in the HTML.
  multiple = input(false, { transform: booleanAttribute });

  // The current value of the list.
  // multiple: the array of selected values. Otherwise: the selected value.
  value = signal<unknown>(null);

  // true when the form disables the control. The options read it to
  // disable their inputs.
  disabled = signal(false);

  // The radios of one list share a name, so the browser groups them
  // (only one can be checked). The options put it on their radio.
  readonly name = `item-list-${nextId++}`;

  // The function the form gave us in registerOnChange().
  // Calling it sends the new value to the form (ngModel / formControl).
  // It starts as an empty function, in case it's called before the form
  // registers.
  private onChange: (value: unknown) => void = () => {};

  // The function the form gave us in registerOnTouched().
  // Calling it marks the control as "touched" (used by validation messages).
  private onTouched: () => void = () => {};

  // Asked by each option: "am I selected?".
  // multiple: true if the option is in the array.
  // Otherwise: true if the option is the value.
  isSelected(option: unknown): boolean {
    const value = this.value();
    if (this.multiple()) {
      return Array.isArray(value) && value.includes(option);
    }
    return value === option;
  }

  // Called by an option when the user clicks it.
  // multiple: adds the option to the array, or removes it if it's already
  // there (always a NEW array). Otherwise: the option becomes the value.
  // Then it saves the value and tells the form (change + touched).
  select(option: unknown) {
    let value = option;
    if (this.multiple()) {
      const current = Array.isArray(this.value()) ? (this.value() as unknown[]) : [];
      value = current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option];
    }
    this.value.set(value);
    this.onChange(value);
    this.onTouched();
  }

  // ControlValueAccessor: Angular forms call these four methods.

  // Form -> component: the form gives a new value (first render,
  // ngModel changes, form.setValue). We store it, so the right rows
  // become checked.
  writeValue(value: unknown) {
    this.value.set(value);
  }

  // Called once at the start. The form gives the function to call when
  // the value changes. We keep it in onChange.
  registerOnChange(fn: (value: unknown) => void) {
    this.onChange = fn;
  }

  // Called once at the start. The form gives the function to call when
  // the user touches the control. We keep it in onTouched.
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }

  // Called when the form disables or enables the control
  // (e.g. control.disable()). We store it, and the inputs read it.
  setDisabledState(isDisabled: boolean) {
    this.disabled.set(isDisabled);
  }
}
