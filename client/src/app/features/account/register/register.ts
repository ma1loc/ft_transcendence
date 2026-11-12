import { Component, inject, signal } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AccountService } from "../../../core/services/account.service";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";
import { Button } from "../../../shared/components/button/button";
import { InputField } from "../../../shared/directives/input";
import { Alert } from "../../../shared/components/alert/alert";
import { Separator } from "../../../shared/directives/separator";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";

@Component({
  imports: [
    TranslocoPipe,
    RouterLink,
    Button,
    FormsModule,
    ReactiveFormsModule,
    InputField,
    Alert,
    Separator,
    Icon,
    IconButton,
  ],
  selector: "app-register",
  styleUrls: ["../auth.css", "./register.css"],
  templateUrl: "./register.html",
})
export class RegisterComponent {
  account = inject(AccountService);
  route = inject(Router);
  authError = signal<string | null>(null);
  isLoading = signal(false);

  passwordVisibility = signal<boolean>(false);

  constructor() {
    this.registerForm.valueChanges.subscribe(() => {
      if (this.authError()) this.authError.set(null);
    });
  }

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
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).+$/,
        ),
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

  get passwordRules() {
    const password = this.registerForm.controls.password.value ?? "";
    return [
      {
        // > Length >= 8
        key: "auth.ruleLength",
        ok: password.length >= 8,
      },
      {
        // > A-Za-z
        key: "auth.ruleCase",
        ok: /[A-Z]/.test(password) && /[a-z]/.test(password),
      },
      {
        // > 0-9
        key: "auth.ruleNumber",
        ok: /\d/.test(password),
      },
      {
        // > !(A-Za-z0-9)
        key: "auth.ruleSymbol",
        ok: /[^a-zA-Z0-9]/.test(password),
      },
    ];
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      this.authError.set("auth.invalidRegistration");
      return;
    }

    this.isLoading.set(true);
    this.account.register(this.registerForm.value).subscribe({
      next: (response) => {
        this.route.navigateByUrl("account/login", {
          state: { registered: true },
        });
        this.isLoading.set(false);
      },
      error: (err) => {
        if (err.status === 400) {
          this.authError.set("auth.emailAlreadyExists");
        } else {
          this.authError.set("auth.serverError");
        }
        this.isLoading.set(false);
      },
    });
  }
}
