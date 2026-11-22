import { Component, computed, inject } from "@angular/core";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { Icon } from "../icon/icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { IconButton } from "../icon-button/icon-button";

const toastData = new Map([
  [toastTypes.Success, {cssClass: 'toast-success', iconName: 'check_circle'}],
  [toastTypes.Info, {cssClass: 'toast-info', iconName: 'privacy_tip'}],
  [toastTypes.Warning, {cssClass: 'toast-warning', iconName: 'error'}],
  [toastTypes.Error, {cssClass: 'toast-error', iconName: 'cancel'}],
]);

@Component({
  imports: [Icon, TranslocoPipe, IconButton],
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

  toastData = computed(() => {
    if (this.toastService.getToastType === null) 
      return null;
    return toastData.get(this.toastService.getToastType);
  })
}
