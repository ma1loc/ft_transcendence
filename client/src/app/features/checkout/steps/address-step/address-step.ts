import { Component, output, signal } from "@angular/core";
import { Separator } from "../../../../shared/directives/separator";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { InputField } from "../../../../shared/directives/input";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { RouterLink } from "@angular/router";
import { Alert } from "../../../../shared/components/alert/alert";
import { TranslocoPipe } from "@jsverse/transloco";
import { Menu } from "../../../../shared/components/menu/menu";
import { SingleList } from "../../../../shared/components/lists/single-list/single-list";
import { SingleOption } from "../../../../shared/components/lists/single-list/single-option";

@Component({
  imports: [
    Separator,
    Icon,
    Button,
    InputField,
    ReactiveFormsModule,
    RouterLink,
    Alert,
    TranslocoPipe,
    Menu,
    SingleList,
    SingleOption,
  ],
  selector: "app-address-step",
  styleUrls: ["../style.css", "./address-step.css"],
  templateUrl: "./address-step.html",
})
export class AddressStep {
  next = output<number>();
  alert = signal<boolean>(false);

  addressForm = new FormGroup({
    fullName: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
      ],
    }),
    line1: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
      ],
    }),
    // *Optional
    line2: new FormControl("", Validators.maxLength(100)),
    city: new FormControl("", { validators: [Validators.required] }),
    state: new FormControl("", { validators: [Validators.maxLength(50)] }),
    country: new FormControl("", {
      validators: [Validators.required, Validators.maxLength(25)],
    }),
    postalCode: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(10),
      ],
    }),
  });

  constructor() {
    this.addressForm.valueChanges.subscribe(() => {
      this.alert.set(false);
    });
  }

  isInvalid(name: string) {
    const field = this.addressForm.get(name);
    return field?.touched && field?.invalid;
  }
  onSubmit() {
    this.addressForm.markAllAsTouched();
    if (this.addressForm.invalid) {
      this.alert.set(true);
      return;
    }
    this.next.emit(2);
  }
}
