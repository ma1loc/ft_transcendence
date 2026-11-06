import { Component, inject } from "@angular/core";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { Separator } from "../../../shared/directives/separator";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { DatePipe } from "@angular/common";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { CreateApiKeyDialog } from "./create-api-key-dialog/create-api-key-dialog";
import { DialogRequest } from "../../../shared/models/confirmation-dialog.model";
import { ConfirmationDialogService } from "../../../core/services/confirmation-dialog.service";

type apiKeyDto = {
  id: number; // unique
  name: string;
  prefix: string; // -> "sq_live_"
  last4: string; // -> "7f3a"
  createdAt: string; // -> ISO date: "2026-10-03T12:00:00Z"
  lastUsedAt: string | null; // -> null = never used before | ISO date
};

@Component({
  imports: [Button, Icon, Separator, IconButton, DatePipe, TranslocoPipe],
  selector: "app-api-keys",
  styleUrl: "./api-keys.css",
  templateUrl: "./api-keys.html",
})
export class ApiKeys {
  dialogHostServ = inject(DialogHostService);
  confirmationDialogSer = inject(ConfirmationDialogService);
  translocoService = inject(TranslocoService);

  openCreateApiKeyDialog() {
    this.dialogHostServ.openDialog(CreateApiKeyDialog);
  }

  // TODO: fetch api keys by an api request.

  // TESTING: for now i will just hard-coded a DTO:
  // readonly apiKeysList: apiKeysDto[] = [];
  readonly apiKeysList: apiKeyDto[] = [
    {
      id: 1,
      name: "key num 1key num 1key num 1key num 1",
      prefix: "sq_live_",
      last4: "7f3a",
      createdAt: "2026-04-03T12:00:00Z",
      lastUsedAt: null,
    },
    {
      id: 2,
      name: "key num 2",
      prefix: "sq_live_",
      last4: "sd22",
      createdAt: "2026-06-03T12:00:00Z",
      lastUsedAt: "2026-02-03T12:00:00Z",
    },
    {
      id: 3,
      name: "key num 3",
      prefix: "sq_live_",
      last4: "dfa3",
      createdAt: "2026-10-03T12:00:00Z",
      lastUsedAt: "2024-09-03T12:00:00Z",
    },
  ];

  maskedKey(apiKey: apiKeyDto): string {
    return `${apiKey.prefix}${"•".repeat(12)}${apiKey.last4}`;
  }

  // TODO: create meta of delete component
  onDelete(key: apiKeyDto) {
    const t = (key: string, params?: object) =>
      this.translocoService.translate(key, params);
    const dialogRequest: DialogRequest = {
      title: t("apiKeys.deleteConfirmation.title"),
      message: t("apiKeys.deleteConfirmation.message", { name: key.name }),
      iconName: "delete",
      cancelButtonLabel: t("apiKeys.deleteConfirmation.cancel"),
      confirmButtonLabel: t("apiKeys.deleteConfirmation.confirm"),
    };

    this.confirmationDialogSer.open(dialogRequest, (answer) => {
      // TODO: call the backend to delete key.id
	  if (answer) {console.log('backend called to delete an API key :)')}
    });
  }
}
