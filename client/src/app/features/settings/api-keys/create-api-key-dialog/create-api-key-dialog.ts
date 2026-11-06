import { Component, inject } from "@angular/core";
import { InputField } from "../../../../shared/directives/input";
import { Button } from "../../../../shared/components/button/button";
import { DialogHostService } from "../../../../core/services/dialog-host.service";

@Component({
  imports: [InputField, Button],
  selector: "app-create-api-key-dialog",
  styleUrl: "./create-api-key-dialog.css",
  templateUrl: "./create-api-key-dialog.html",
})
export class CreateApiKeyDialog {
  dialogHostServ = inject(DialogHostService);
}
