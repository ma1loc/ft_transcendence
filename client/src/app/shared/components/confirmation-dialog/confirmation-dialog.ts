import { Component } from "@angular/core";
import { DialogRequest, DialogType } from "../../models/confirmation-dialog.model";

@Component({
  imports: [],
  selector: "app-confirmation-dialog",
  styleUrl: "./confirmation-dialog.css",
  templateUrl: "./confirmation-dialog.html",
})
export class ConfirmationDialog {
  dialogAnswer: DialogRequest = {
    title: "Logout",
    message: "are you sure want to logout!!!",
    confirmButtonLabel: "Logout",
    cancelButtonLabel: "cancel",
    type: DialogType.normal,
  };
}
