import { Component, output } from "@angular/core";
import { Separator } from "../../../../shared/directives/separator";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { InputField } from "../../../../shared/directives/input";
import { FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";

@Component({
  imports: [Separator, Icon, Button, InputField, ReactiveFormsModule, RouterLink],
  selector: "app-address-step",
  styleUrls: ["../style.css", "./address-step.css"],
  templateUrl: "./address-step.html",
})
export class AddressStep {
  next = output<number>();

  // TODO: Validation (skipped right now)
  addressForm = new FormGroup({
    fullName: new FormControl(""),
    line1: new FormControl(""),
    line2: new FormControl(""),
    city: new FormControl(""),
    state: new FormControl(""),
    country: new FormControl(""),
    postalCode: new FormControl(""),
  });

  onSubmit() {
    if (this.addressForm.invalid) {
      // TODO: Error msg (skipped right now)
      return;
    }
    this.next.emit(2);
  }
}
