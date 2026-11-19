import { Component, inject, inject, signal } from "@angular/core";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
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
import { Alert } from "../../../shared/components/alert/alert";
import { AccountService } from "../../../core/services/account.service";
import { ConfirmationDialogService } from "../../../core/services/confirmation-dialog.service";
import {
  DialogRequest,
  DialogType,
} from "../../../shared/models/confirmation-dialog.model";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { TwoFactorSetupDialog } from "./two-factor-setup-dialog/two-factor-setup-dialog";
import { AccountService } from "../../../core/services/account.service";
import { ToastService, toastTypes } from "../../../core/services/toast.service";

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
    Alert,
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
  passwordAlert = signal<{ type: "error" | "success"; message: string } | null>(
    null,
  );
  isLoading = signal(false);
  accountServ = inject(AccountService);
  dialogServ = inject(ConfirmationDialogService);
  dialogHost = inject(DialogHostService);
  toastServ = inject(ToastService);
  translocoServ = inject(TranslocoService);
  twoFactorEnabled = signal<boolean>(false);
  accountServ = inject(AccountService);

  constructor() {
    this.securityForm.valueChanges.subscribe(() => {
      if (this.passwordAlert()) this.passwordAlert.set(null);
    });

    this.accountServ.twoFactorAuth({}).subscribe((response) => {
      this.twoFactorEnabled.set(response.isTwoFactorEnabled);
    });

    this.dialogHost.closed.subscribe(() => {
      this.accountServ.twoFactorAuth({}).subscribe((response) => {
        this.twoFactorEnabled.set(response.isTwoFactorEnabled);
      });
    });
  }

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
      this.securityForm.controls.currentPass.invalid &&
      this.securityForm.controls.currentPass.touched
    );
  }

  get newPassInvalid() {
    return (
      this.securityForm.controls.newPass.invalid &&
      this.securityForm.controls.newPass.touched
    );
  }
  get confirmPassInvalid() {
    return (
      this.securityForm.controls.confirmPass.touched &&
      (this.securityForm.controls.confirmPass.invalid ||
        this.securityForm.hasError("passwordsMismatch"))
    );
  }

  onSubmit() {
    this.securityForm.markAllAsTouched();
    if (this.securityForm.invalid) {
      this.passwordAlert.set({
        type: "error",
        message: "security.updateFailed",
      });
      return;
    }
    this.isLoading.set(true);
    this.accountServ
      .changePassword(
        this.securityForm.value.currentPass ?? "",
        this.securityForm.value.newPass ?? "",
      )
      .subscribe({
        next: () => {
          this.passwordAlert.set({
            type: "success",
            message: "security.passwordUpdated",
          });
          this.isLoading.set(false);
        },
        error: (err) => {
          if (err.status === 400) {
            this.passwordAlert.set({
              type: "error",
              message: "security.wrongCurrentPassword",
            });
          } else {
            this.passwordAlert.set({
              type: "error",
              message: "security.updateFailed",
            });
          }
          this.isLoading.set(false);
        },
      });
  }

  on2FASetup() {
    this.dialogHost.openDialog(TwoFactorSetupDialog);
  }

  on2FADisable() {
    const dialog: DialogRequest = {
      title: this.translocoServ.translate("security.turnOffConfirmation.title"),
      message: this.translocoServ.translate(
        "security.turnOffConfirmation.message",
      ),
      iconName: "safety_check_off",
      confirmButtonLabel: this.translocoServ.translate(
        "security.turnOffConfirmation.confirm",
      ),
      cancelButtonLabel: this.translocoServ.translate(
        "security.turnOffConfirmation.cancel",
      ),
      type: DialogType.danger,
    };
    this.dialogServ.open(dialog, (answer) => {
      if (answer) {
        this.accountServ.twoFactorAuth({ enable: false }).subscribe({
          next: () => {
            this.twoFactorEnabled.set(false);
            this.toastServ.exposeToastEvent(
              this.translocoServ.translate(
                "security.turnOffConfirmation.disabled",
              ),
              toastTypes.Success,
            );
          },
          error: () => {
            this.toastServ.exposeToastEvent(
              this.translocoServ.translate(
                "security.turnOffConfirmation.disableFailed",
              ),
              toastTypes.Warning,
            );
          },
        });
      }
    });
  }
}
