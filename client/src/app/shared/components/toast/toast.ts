import { Component, inject } from "@angular/core";
import { MatIcon } from "@angular/material/icon";
import { ToastService, toastTypes } from "../../../core/services/toast.service";

@Component({
  imports: [MatIcon],
  selector: "app-toast",
  styleUrl: "./toast.css",
  templateUrl: "./toast.html",
})
export class Toast {
  toastService = inject(ToastService);
  toastTypes = toastTypes;

  closeToastEvent() {
	this.toastService.toggleToastEvent();
  }
}
