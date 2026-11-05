import { Component, inject } from "@angular/core";
import { AvatarService } from "../../../core/services/avatar.service";
import { TranslocoPipe } from "@jsverse/transloco";
import { AccountService } from "../../../core/services/account.service";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { TranslocoService } from "@jsverse/transloco";
import { ConfirmationDialogService } from "../../../core/services/confirmation-dialog.service";
import { DialogRequest } from "../../../shared/models/confirmation-dialog.model";
import { Icon } from "../../../shared/components/icon/icon";
import { Avatar } from "../../../shared/components/avatar/avatar";
import { RouterLink } from "@angular/router";

@Component({
  imports: [TranslocoPipe, Icon, Avatar, RouterLink],
  selector: "app-user-menu",
  styleUrl: "./user-menu.css",
  templateUrl: "./user-menu.html",
})
export class UserMenu {
  avatarService = inject(AvatarService);
  accountService = inject(AccountService);
  toastService = inject(ToastService);
  translocoService = inject(TranslocoService);
  confirmationDialogService = inject(ConfirmationDialogService);

  onLogout() {
    this.avatarService.avatarToggle();

    const dialogRequest: DialogRequest = {
      title: this.translocoService.translate(
        "userMenu.logoutConfirmation.title",
      ),
      message: this.translocoService.translate(
        "userMenu.logoutConfirmation.message",
      ),
      cancelButtonLabel: this.translocoService.translate(
        "userMenu.logoutConfirmation.cancel",
      ),
      confirmButtonLabel: this.translocoService.translate(
        "userMenu.logoutConfirmation.confirm",
      ),
    };

    this.confirmationDialogService.open(dialogRequest, (answer) => {
      if (answer) this.logout();
    });
  }

  logout() {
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
