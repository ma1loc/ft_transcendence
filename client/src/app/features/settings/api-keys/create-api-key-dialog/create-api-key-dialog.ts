import { Component, inject, signal } from "@angular/core";
import { InputField } from "../../../../shared/directives/input";
import { Button } from "../../../../shared/components/button/button";
import { DialogHostService } from "../../../../core/services/dialog-host.service";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { ApiKeysService } from "../../../../core/services/api-keys.service";
import {
  ToastService,
  toastTypes,
} from "../../../../core/services/toast.service";
import { ApiKeyCreatedDialog } from "../api-key-created-dialog/api-key-created-dialog";

@Component({
  imports: [InputField, Button, ReactiveFormsModule, TranslocoPipe],
  selector: "app-create-api-key-dialog",
  styleUrl: "./create-api-key-dialog.css",
  templateUrl: "./create-api-key-dialog.html",
})
export class CreateApiKeyDialog {
  dialogHostServ = inject(DialogHostService);
  apiKeysServ = inject(ApiKeysService);
  toastServ = inject(ToastService);
  translocoServ = inject(TranslocoService);
  loading = signal(false);

  apiKeyForm = new FormGroup({
    apiKeyName: new FormControl("", {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(40),
        Validators.pattern(/^[a-zA-Z0-9_]+$/),
      ],
    }),
  });

  get isApiKeyNameInvalid() {
    return (
      this.apiKeyForm.controls.apiKeyName.invalid &&
      this.apiKeyForm.controls.apiKeyName.touched &&
      this.apiKeyForm.controls.apiKeyName.dirty
    );
  }

  onCreate() {
    if (this.apiKeyForm.invalid) {
      return;
    }

    this.loading.set(true);
    this.apiKeysServ
      .createApiKey(this.apiKeyForm.controls.apiKeyName.value)
      .subscribe({
        next: (response) => {
          this.apiKeysServ.newKey.set(response.apiKey);
		  this.apiKeysServ.loadApiKeys();
          this.toastServ.exposeToastEvent(
            this.translocoServ.translate("apiKeys.createDialog.success"),
            toastTypes.Success,
          );

          this.dialogHostServ.openDialog(ApiKeyCreatedDialog);
          this.loading.set(false);
        },
        error: (err) => {
          this.toastServ.exposeToastEvent(
            this.translocoServ.translate("apiKeys.createDialog.failed"),
            toastTypes.Error,
          );
          this.loading.set(false);
          this.dialogHostServ.close();
        },
      });
  }
}
