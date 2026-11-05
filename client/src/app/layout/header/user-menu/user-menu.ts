import { Component, inject } from "@angular/core";
import { AvatarService } from "../../../core/services/avatar.service";
import { TranslocoPipe } from "@jsverse/transloco";
import { Icon } from "../../../shared/components/icon/icon";
import { Avatar } from "../../../shared/components/avatar/avatar";
import { RouterLink } from "@angular/router";
import { LogoutService } from "../../../core/services/logout.service";
import { AccountService } from "../../../core/services/account.service";

@Component({
  imports: [TranslocoPipe, Icon, Avatar, RouterLink],
  selector: "app-user-menu",
  styleUrl: "./user-menu.css",
  templateUrl: "./user-menu.html",
})
export class UserMenu {
  avatarService = inject(AvatarService);
  logoutService = inject(LogoutService);
  accountService = inject(AccountService)

  onLogout() {
    this.avatarService.avatarToggle();
    this.logoutService.confirm();
  }

}
