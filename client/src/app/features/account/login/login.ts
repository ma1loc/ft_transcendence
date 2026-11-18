import { Component, inject, signal } from "@angular/core";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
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
import { Alert } from "../../../shared/components/alert/alert";
import { Separator } from "../../../shared/directives/separator";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { email, validate } from "@angular/forms/signals";

@Component({
  imports: [
    TranslocoPipe,
    ReactiveFormsModule,
    Button,
    InputField,
    Alert,
    Separator,
    Icon,
    IconButton,
    RouterLink,
  ],
  selector: "app-login",
  styleUrl: "../auth.css",
  templateUrl: "./login.html",
})
export class LoginComponent {
  private route = inject(Router);
  private accountServ = inject(AccountService);
  private activatedRoute = inject(ActivatedRoute);
  private translocoService = inject(TranslocoService);
  private toastService = inject(ToastService);
  private authError = signal<string | null>(null);
  private registered = signal<boolean>(false);
  requiresTwoFactor = signal<boolean>(false);
  passwordVisibility = signal<boolean>(false);
  isLoading = signal(false);
  isDigitsInvalid = signal(false);
  confirmationCodeForm = new FormGroup({
    sixDigit: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(6),
        Validators.pattern(/^[\d]+$/),
      ],
    }),
  });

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

  constructor() {
    if (history.state.registered) this.registered.set(true);

    this.loginForm.valueChanges.subscribe(() => {
      if (this.authError()) this.authError.set(null);
      if (this.registered()) this.registered.set(false);
    });

    this.confirmationCodeForm.valueChanges.subscribe(() => {
      if (this.isDigitsInvalid()) this.isDigitsInvalid.set(false);
    });
  }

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

  get returnUrl() {
    return this.activatedRoute.snapshot.queryParams["returnUrl"] ?? "/shop";
  }

  get isSixDigitInvalid() {
    return (
      this.confirmationCodeForm.invalid && this.confirmationCodeForm.touched
    );
  }

  onSubmit() {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      this.authError.set("auth.invalidCredentials");
      return;
    }

    this.isLoading.set(true);
    this.accountServ.login(this.loginForm.value).subscribe({
      next: () => {
        this.accountServ.getUserInfo().subscribe({
          next: () => {
            this.route.navigateByUrl(this.returnUrl);
            this.toastService.exposeToastEvent(
              this.translocoService.translate("auth.loginSuccess"),
              toastTypes.Success,
            );
            this.isLoading.set(false);
          },
          error: () => {
            this.authError.set("auth.serverError");
            this.isLoading.set(false);
          },
        });
      },
      error: (err) => {
        if (err.status === 401 && err.error?.detail === "RequiresTwoFactor") {
          this.requiresTwoFactor.set(true);
        } else if (err.status === 401 || err.status === 400) {
          this.authError.set("auth.invalidCredentials");
        } else {
          this.authError.set("auth.serverError");
        }
        this.isLoading.set(false);
      },
    });
  }

  onVerify() {
    this.confirmationCodeForm.markAllAsTouched();

    if (this.confirmationCodeForm.invalid) return;

    this.isLoading.set(true);

    this.accountServ
      .login({
        email: this.loginForm.value.email,
        password: this.loginForm.value.password,
        twoFactorCode: this.confirmationCodeForm.value.sixDigit,
      })
      .subscribe({
        next: () => {
          this.accountServ.getUserInfo().subscribe({
            next: () => {
              this.route.navigateByUrl(this.returnUrl);
              this.toastService.exposeToastEvent(
                this.translocoService.translate("auth.loginSuccess"),
                toastTypes.Success,
              );
              this.isLoading.set(false);
            },
            error: () => {
              this.authError.set("auth.serverError");
              this.isLoading.set(false);
            },
          });
        },
        error: () => {
          this.isLoading.set(false);
          this.isDigitsInvalid.set(true);
        },
      });
  }
}
