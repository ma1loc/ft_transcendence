import { Component, inject } from "@angular/core";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { Separator } from "../../../shared/directives/separator";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { DatePipe } from "@angular/common";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { CreateApiKeyDialog } from "./create-api-key-dialog/create-api-key-dialog";
import {
  DialogRequest,
  DialogType,
} from "../../../shared/models/confirmation-dialog.model";
import { ConfirmationDialogService } from "../../../core/services/confirmation-dialog.service";
import { ApiKey } from "../../../shared/models/api-key";
import { ApiKeysService } from "../../../core/services/api-keys.service";

@Component({
  imports: [Button, Icon, Separator, IconButton, DatePipe, TranslocoPipe],
  selector: "app-api-keys",
  styleUrl: "./api-keys.css",
  templateUrl: "./api-keys.html",
})
export class ApiKeys {
  dialogHostServ = inject(DialogHostService);
  confirmationDialogServ = inject(ConfirmationDialogService);
  translocoServ = inject(TranslocoService);
  apiKeysServ = inject(ApiKeysService);

  constructor() {
    this.apiKeysServ.loadApiKeys();
  }

  openCreateApiKeyDialog() {
    this.dialogHostServ.openDialog(CreateApiKeyDialog);
  }

  maskedKey(apiKey: ApiKey): string {
    return `${apiKey.keyPrefix}${"•".repeat(12)}${apiKey.keySuffix}`;
  }

  onDelete(key: ApiKey) {
    const t = (path: string, params?: object) =>
      this.translocoServ.translate(path, params);
    const dialogRequest: DialogRequest = {
      title: t("apiKeys.deleteConfirmation.title"),
      message: t("apiKeys.deleteConfirmation.message", { name: key.name }),
      iconName: "delete",
      cancelButtonLabel: t("apiKeys.deleteConfirmation.cancel"),
      confirmButtonLabel: t("apiKeys.deleteConfirmation.confirm"),
      type: DialogType.danger,
    };

    this.confirmationDialogServ.open(dialogRequest, (answer) => {
      if (answer) {
        this.apiKeysServ
          .deleteApiKey(key.id)
          .subscribe(() => this.apiKeysServ.loadApiKeys());
      }
    });
  }
}
