import { inject, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { AccountService } from "./account.service";
import { AvatarService } from "./avatar.service";
import { ToastService, toastTypes } from "./toast.service";
import { ConfirmationDialogService } from "./confirmation-dialog.service";
import { DialogRequest } from "../../shared/models/confirmation-dialog.model";
import { Router } from "@angular/router";

@Injectable({ providedIn: "root" })
export class LogoutService {
  private accountService = inject(AccountService);
  private avatarService = inject(AvatarService);
  private toastService = inject(ToastService);
  private translocoService = inject(TranslocoService);
  private confirmationDialogService = inject(ConfirmationDialogService);
  private router = inject(Router);

  // Asks "Log out?", then logs out if the user says yes
  confirm() {
    const t = (key: string) => this.translocoService.translate(key);
    const dialogRequest: DialogRequest = {
      title: t("userMenu.logoutConfirmation.title"),
      message: t("userMenu.logoutConfirmation.message"),
      iconName: "logout",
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
        this.router.navigateByUrl("/");
        if (this.avatarService.getAvatarStat) {
          this.avatarService.avatarToggle();
        }
        this.toastService.exposeToastEvent(
          this.translocoService.translate("auth.logoutSuccess"),
          toastTypes.Success,
        );
      },
      error: (err) => {
        if (err.status === 401) {
          this.accountService.currentUser.set(null);
          this.router.navigateByUrl("/");
          return;
        }
        this.toastService.exposeToastEvent(
          this.translocoService.translate("auth.logoutFailed"),
          toastTypes.Error,
        );
      },
    });
  }
}
