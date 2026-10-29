import { Component } from "@angular/core";
import { DialogRequest, DialogType } from "../../models/dialog";


@Component({
  imports: [],
  selector: "app-dialog",
  styleUrl: "./dialog.css",
  templateUrl: "./dialog.html",
})
export class Dialog {

	dialogAnswer: DialogRequest = {
		title: "Logout",
		message: "are you sure want to logout!!!",
		confirmButtonLabel: "Logout",
		cancelButtonLabel: "cancel",
		type: DialogType.normal
	}
}
