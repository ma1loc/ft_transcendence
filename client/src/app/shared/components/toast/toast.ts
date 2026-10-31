import { Component, inject } from "@angular/core";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { Icon } from "../icon/icon";

@Component({
  imports: [Icon],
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
