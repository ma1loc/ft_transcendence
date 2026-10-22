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
import { AccountService } from "../../../core/services/account.service";
import { themeToggle } from "../../../core/services/themeToggle.service";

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
  account = inject(AccountService);
  themeToggle = inject(themeToggle);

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
    email: new FormControl("", {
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
      this.registerForm.controls.firstName.invalid &&
      this.registerForm.controls.firstName.dirty
    );
  }

  get isLastNameInvalid() {
    return (
      this.registerForm.controls.lastName.touched &&
      this.registerForm.controls.lastName.invalid &&
      this.registerForm.controls.lastName.dirty
    );
  }
  get isEmailInvalid() {
    return (
      this.registerForm.controls.email.touched &&
      this.registerForm.controls.email.invalid &&
      this.registerForm.controls.email.dirty
    );
  }
  get isPasswordInvalid() {
    return (
      this.registerForm.controls.password.touched &&
      this.registerForm.controls.password.invalid &&
      this.registerForm.controls.password.dirty
    );
  }

  onBasicRegistration() {
    if (this.registerForm.invalid) {
      /* TODO: Sign in with invalid inputs UI massage */
      console.log("Basic Registration failed");
    } else {
      // TODO: Register API call
      console.log("Basic Registration pressed");
      this.account.register(this.registerForm.value).subscribe({
        next: (response) => {
          console.log(`Response: ${response}`);
        },
        error: (err) => {
          console.log("Response error:", err.error || err);
        },
      });
    }
  }
}
