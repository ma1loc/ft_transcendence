import { Component, inject, signal } from "@angular/core";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";
import { Router, RouterLink } from "@angular/router";
import { AccountService } from "../../../core/services/account.service";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { Button } from "../../../shared/components/button/button";
import { InputField } from "../../../shared/directives/input";

@Component({
  imports: [TranslocoPipe, RouterLink, ReactiveFormsModule, Button, InputField],
  selector: "app-login",
  styleUrl: "./login.css",
  templateUrl: "./login.html",
})
export class LoginComponent {
  themeToggel = inject(ThemeToggleService);
  account = inject(AccountService);
  route = inject(Router);
  authError = signal<string | null>(null);
  registered = signal<boolean>(false);
  toastService = inject(ToastService);
  translocoService = inject(TranslocoService);

  /*
	FormGroup: grouping form key:value inputs as (Controller)
  */
  constructor() {
    if (history.state.registered) this.registered.set(true);

    this.loginForm.valueChanges.subscribe(() => {
      if (this.authError()) this.authError.set(null);
      if (this.registered()) this.registered.set(false);
    });
  }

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
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).+$/,
        ),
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

  // TODO:
  onSubmit() {
    if (this.loginForm.invalid) return;

    this.account.login(this.loginForm.value).subscribe({
      next: () => {
        // TODO: using getUserInfo

        // Hardcoded values.
        // ------------------------------------
        this.account.currentUser.set({
          firstName: "youness",
          lastName: "anflous",
          email: "anayouness51@gmail.com",
          address: null,
        });
        // ------------------------------------
        this.route.navigateByUrl("shop");
        this.toastService.exposeToastEvent(
          this.translocoService.translate("auth.loginSuccess"),
          toastTypes.Success,
        );
      },
      error: (err) => {
        if (err.status === 401 || err.status === 400) {
          this.authError.set("auth.invalidCredentials");
        } else {
          this.authError.set("auth.serverError");
        }
      },
    });
  }
}
