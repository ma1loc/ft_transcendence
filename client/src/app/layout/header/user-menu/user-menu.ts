import { Component, inject } from "@angular/core";
import { AvatarService } from "../../../core/services/avatar.service";
import { MatIcon } from "@angular/material/icon";
import { TranslocoPipe } from "@jsverse/transloco";
import { AccountService } from "../../../core/services/account.service";

@Component({
  imports: [MatIcon, TranslocoPipe],
  selector: "app-user-menu",
  styleUrl: "./user-menu.css",
  templateUrl: "./user-menu.html",
})
export class UserMenu {
  avatarService = inject(AvatarService);
  accountService = inject(AccountService);

  onLogout() {
    if (this.avatarService.getAvatarStat) this.avatarService.avatarToggle();
    // TODO: subscribe to logout event
    this.accountService.logout().subscribe({
      next: () => {
        // TODO redirection and massage tell the user it's logout successfully
      },
      error: (err) => {},
    });
  }
}
