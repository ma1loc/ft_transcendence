import { Component, inject, input } from "@angular/core";
import { Button } from "../../../../shared/components/button/button";
import { Icon } from "../../../../shared/components/icon/icon";
import { IconButton } from "../../../../shared/components/icon-button/icon-button";
import { InputField } from "../../../../shared/directives/input";
import { ClipboardModule } from "@angular/cdk/clipboard";
import { DialogHostService } from "../../../../core/services/dialog-host.service";
import {
  ToastService,
  toastTypes,
} from "../../../../core/services/toast.service";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { ApiKeys } from "../api-keys";
import { ApiKeysService } from "../../../../core/services/api-keys.service";

@Component({
  imports: [
    Button,
    Icon,
    IconButton,
    InputField,
    ClipboardModule,
    TranslocoPipe,
  ],
  selector: "app-api-key-created-dialog",
  styleUrl: "./api-key-created-dialog.css",
  templateUrl: "./api-key-created-dialog.html",
})
export class ApiKeyCreatedDialog {
  dialogHostServ = inject(DialogHostService);
  toastService = inject(ToastService);
  translocoService = inject(TranslocoService);
  apiKeysService = inject(ApiKeysService);

  onCopySuccess() {
    this.toastService.exposeToastEvent(
      this.translocoService.translate("apiKeys.createdDialog.copied"),
      toastTypes.Success,
    );
  }

  onDone() {
    this.apiKeysService.newKey.set(null);
    this.dialogHostServ.close();
  }
}
