import { Component, inject, signal } from "@angular/core";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { Button } from "../../../../shared/components/button/button";
import { DialogHostService } from "../../../../core/services/dialog-host.service";
import { InputField } from "../../../../shared/directives/input";
import { Icon } from "../../../../shared/components/icon/icon";
import { IconButton } from "../../../../shared/components/icon-button/icon-button";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import {
  ToastService,
  toastTypes,
} from "../../../../core/services/toast.service";

@Component({
  imports: [
    Button,
    InputField,
    Icon,
    IconButton,
    ReactiveFormsModule,
    TranslocoPipe,
  ],
  selector: "app-two-factor-setup-dialog",
  styleUrl: "./two-factor-setup-dialog.css",
  templateUrl: "./two-factor-setup-dialog.html",
})
export class TwoFactorSetupDialog {
  dialogHostServ = inject(DialogHostService);
  toastServ = inject(ToastService);
  translocoServ = inject(TranslocoService);
  towFactorSteps = signal(1);
  towFactorTotalSteps = 2;
  isDigitsInvalid = signal(false);
  // Testing only
  towFactorKey = signal("kq7m 2xvb p4nd hy6r t3wc 5gfa jzle q2ua");

  constructor() {
    this.confirmationCodeForm.valueChanges.subscribe(() => {
      if (this.isDigitsInvalid()) this.isDigitsInvalid.set(false);
    });
  }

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

  get isSixDigitInvalid() {
    return (
      this.confirmationCodeForm.invalid && this.confirmationCodeForm.touched
    );
  }

  async onCopy() {
    try {
      await navigator.clipboard.writeText(this.towFactorKey());
      this.toastServ.exposeToastEvent(
        this.translocoServ.translate("security.twoFactorSetup.copied"),
        toastTypes.Success,
      );
    } catch {
      this.toastServ.exposeToastEvent(
        this.translocoServ.translate("security.twoFactorSetup.copyFailed"),
        toastTypes.Error,
      );
    }
  }

  onVerify() {
    this.confirmationCodeForm.markAllAsTouched();
  }
}
