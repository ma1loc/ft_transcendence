import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { MatButtonModule } from "@angular/material/button";
import { themeToggle } from "../../../core/services/themeToggle.service";
import { RouterLink } from "@angular/router";
import { account } from "../../../core/services/account.service";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { ConstantPool } from "@angular/compiler";

@Component({
  imports: [TranslocoPipe, MatButtonModule, RouterLink, ReactiveFormsModule],
  selector: "app-login",
  styleUrl: "./login.component.css",
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  themeToggel = inject(themeToggle);
  account = inject(account);

  /*
	FormGroup: grouping form key:value inputs as (Controller)
  */
  loginForm = new FormGroup({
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

  get isEmailInvalid() {
    return (
      this.loginForm.controls.email.touched &&
      this.loginForm.controls.email.invalid &&
      this.loginForm.controls.email.dirty
    );
  }

  get isPasswordInvalid() {
    return (
      this.loginForm.controls.password.touched &&
      this.loginForm.controls.password.invalid &&
      this.loginForm.controls.password.dirty
    );
  }

  onBasicSignIn() {
    if (this.loginForm.invalid) {
      /* TODO: Sign in with invalid inputs UI massage */
      console.log("Basic login failed"); // rm-me
    } else {
      console.log("Basic login pressed"); // rm-me
      // TODO: Login API call
      this.account.login(this.loginForm.value).subscribe({
        next: (response) => {
          console.log(`response ready => ${response}`);
        },
        error: (error) => {
          console.log(`response it's an error => ${error.errorMessage}`);
        },
      });
    }
  }
}
