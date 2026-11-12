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
  private account = inject(AccountService);
  private route = inject(Router);
  private authError = signal<string | null>(null);
  private registered = signal<boolean>(false);
  private toastService = inject(ToastService);
  private translocoService = inject(TranslocoService);
  private activatedRoute = inject(ActivatedRoute);

  passwordVisibility = signal<boolean>(false);
  isLoading = signal(false);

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

  onSubmit() {
    if (this.loginForm.invalid) {
      this.authError.set("auth.invalidCredentials");
      return;
    }

    this.isLoading.set(true);
    this.account.login(this.loginForm.value).subscribe({
      next: () => {
        this.account.getUserInfo().subscribe({
          next: () => {
            const returnUrl =
              this.activatedRoute.snapshot.queryParams["returnUrl"] ?? "/shop";
            this.route.navigateByUrl(returnUrl);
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
        if (err.status === 401 || err.status === 400) {
          this.authError.set("auth.invalidCredentials");
        } else {
          this.authError.set("auth.serverError");
        }
        this.isLoading.set(false);
      },
    });
  }
}
