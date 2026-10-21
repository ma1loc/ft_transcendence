import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { MatButtonModule } from "@angular/material/button";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";
import { RouterLink } from "@angular/router";
import { account } from "../../../core/services/account.service";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";

@Component({
  imports: [TranslocoPipe, MatButtonModule, RouterLink, ReactiveFormsModule],
  selector: "app-login",
  styleUrl: "./login.component.css",
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  themeToggel = inject(ThemeToggleService);
  oAuthLogin = inject(account);

  /*
	FormGroup: gruping form key:value inputs as (Controler)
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
      this.loginForm.controls.email.invalid
    );
  }

  get isPasswordInvalid() {
    return (
      this.loginForm.controls.password.touched &&
      this.loginForm.controls.password.invalid
    );
  }

  onBasicSignIn() {
    console.log("Basic login pressed");
  }
}
