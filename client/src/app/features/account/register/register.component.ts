import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { account } from "../../../core/services/account.service";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";

@Component({
  imports: [
    TranslocoPipe,
    MatButtonModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
  ],
  selector: "app-register",
  styleUrl: "./register.component.css",
  templateUrl: "./register.component.html",
})
export class RegisterComponent {
  oAuthLogin = inject(account);
  themeToggle = inject(ThemeToggleService);

  registerForm = new FormGroup({
    firstName: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(15),
      ],
    }),
    lastName: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(15),
      ],
    }),
    emailAddr: new FormControl("", {
      validators: [
        Validators.required,
        Validators.email,
        Validators.minLength(3),
        Validators.maxLength(255),
      ],
    }),
    password: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(64),
      ],
    }),	
  });

  get isFirstNameInvalid() {
    return (
      this.registerForm.controls.firstName.touched &&
      this.registerForm.controls.firstName.invalid
    );
  }

  get isLastNameInvalid() {
    return (
      this.registerForm.controls.lastName.touched &&
      this.registerForm.controls.lastName.invalid
    );
  }
  get isEmailAddrInvalid() {
    return (
      this.registerForm.controls.emailAddr.touched &&
      this.registerForm.controls.emailAddr.invalid
    );
  }
  get isPasswordInvalid() {
    return (
      this.registerForm.controls.password.touched &&
      this.registerForm.controls.password.invalid
    );
  }


  onBasicRegistration() {
    console.log("Basic Registration pressed");
  }
}
