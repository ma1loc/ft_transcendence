import { signal, WritableSignal } from "@angular/core";
import { ControlValueAccessor } from "@angular/forms";

// The code that SingleList and MultiList share: the value, the disabled
// state, and the four methods Angular forms call (ControlValueAccessor).
// T = the type of the value: unknown (one value) or unknown[] (many).
export abstract class ListBase<T> implements ControlValueAccessor {
  // The current value. Each child creates it with its own start value:
  // SingleList -> null, MultiList -> [].
  abstract readonly value: WritableSignal<T>;

  // true when the form disables the control. The rows read it.
  disabled = signal(false);

  // Functions the form gives us. Empty at the start, in case they are
  // called before the form registers.
  private onChange: (value: T) => void = () => {};
  private onTouched: () => void = () => {};

  // Asked by each row: "am I selected?". Each child answers its own way.
  abstract isSelected(option: unknown): boolean;

  // Called by the child when the user picks something (select / toggle).
  // Saves the value and tells the form (change + touched).
  protected setValue(value: T) {
    this.value.set(value);
    this.onChange(value);
    this.onTouched();
  }

  // ControlValueAccessor: Angular forms call these four methods.

  // Form -> component (first render, ngModel changes, setValue).
  writeValue(value: T) {
    this.value.set(value);
  }

  // Called once at the start: the function to call when the value changes.
  registerOnChange(fn: (value: T) => void) {
    this.onChange = fn;
  }

  // Called once at the start: the function to call when the user touches it.
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }

  // Called when the form disables or enables the control.
  setDisabledState(isDisabled: boolean) {
    this.disabled.set(isDisabled);
  }
}
