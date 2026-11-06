import { inject, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { AccountService } from "./account.service";
import { AvatarService } from "./avatar.service";
import { ToastService, toastTypes } from "./toast.service";
import { ConfirmationDialogService } from "./confirmation-dialog.service";
import { DialogRequest } from "../../shared/models/confirmation-dialog.model";

@Injectable({ providedIn: "root" })
export class LogoutService {
  private accountService = inject(AccountService);
  private avatarService = inject(AvatarService);
  private toastService = inject(ToastService);
  private translocoService = inject(TranslocoService);
  private confirmationDialogService = inject(ConfirmationDialogService);

  // Asks "Log out?", then logs out if the user says yes
  confirm() {
    const t = (key: string) => this.translocoService.translate(key);
    const dialogRequest: DialogRequest = {
      title: t("userMenu.logoutConfirmation.title"),
      message: t("userMenu.logoutConfirmation.message"),
      iconName: t("logout"),
      cancelButtonLabel: t("userMenu.logoutConfirmation.cancel"),
      confirmButtonLabel: t("userMenu.logoutConfirmation.confirm"),
    };

    this.confirmationDialogService.open(dialogRequest, (answer) => {
      if (answer) this.logout();
    });
  }

  private logout() {
    this.accountService.logout().subscribe({
      next: () => {
        this.accountService.currentUser.set(null);
        if (this.avatarService.getAvatarStat) {
          this.avatarService.avatarToggle();
        }
        this.toastService.exposeToastEvent(
          this.translocoService.translate("auth.logoutSuccess"),
          toastTypes.Success,
        );
      },
      error: (err) => {
        this.toastService.exposeToastEvent(
          this.translocoService.translate("auth.logoutFailed"),
          toastTypes.Error,
        );
      },
    });
  }
}
