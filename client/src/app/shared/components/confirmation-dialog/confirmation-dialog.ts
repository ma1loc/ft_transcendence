import { Component, inject } from "@angular/core";
import { ConfirmationDialogService } from "../../../core/services/confirmation-dialog.service";

@Component({
  imports: [],
  selector: "app-confirmation-dialog",
  styleUrl: "./confirmation-dialog.css",
  templateUrl: "./confirmation-dialog.html",
})
export class ConfirmationDialog {
  CurrentDialog = inject(ConfirmationDialogService);
}
