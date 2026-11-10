import { Component, signal } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { InputField } from "../../../shared/directives/input";
import { Separator } from "../../../shared/directives/separator";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from "@angular/forms";

const passwordsMatch: ValidatorFn = (group) => {
  const newPass = group.get("newPass")?.value;
  const confirmPass = group.get("confirmPass")?.value;
  return newPass === confirmPass ? null : { passwordsMismatch: true };
};

@Component({
  imports: [
    TranslocoPipe,
    Button,
    Icon,
    InputField,
    Separator,
    IconButton,
    ReactiveFormsModule,
  ],
  selector: "app-security",
  styleUrl: "./security.css",
  templateUrl: "./security.html",
})
export class Security {
  // > visibility flags
  showCurrent = signal(false);
  showNew = signal(false);
  showConfirm = signal(false);

  securityForm = new FormGroup(
    {
      currentPass: new FormControl("", {
        validators: [Validators.required],
      }),
      newPass: new FormControl("", {
        validators: [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(64),
          Validators.pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).+$/,
          ),
        ],
      }),
      confirmPass: new FormControl("", {
        validators: [Validators.required],
      }),
    },
    {
      validators: passwordsMatch,
    },
  );

  get currentPassInvalid() {
    return (
      this.securityForm.controls.currentPass.dirty &&
      this.securityForm.controls.currentPass.invalid &&
      this.securityForm.controls.currentPass.touched
    );
  }

  get newPassInvalid() {
    return (
      this.securityForm.controls.newPass.dirty &&
      this.securityForm.controls.newPass.invalid &&
      this.securityForm.controls.newPass.touched
    );
  }
  get confirmPassInvalid() {
    return (
      this.securityForm.controls.confirmPass.dirty &&
      this.securityForm.controls.confirmPass.touched &&
      (this.securityForm.controls.confirmPass.invalid ||
        this.securityForm.hasError("passwordsMismatch"))
    );
  }
}
