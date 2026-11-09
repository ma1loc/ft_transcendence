import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterLink } from "@angular/router";
import { Icon } from "../../../shared/components/icon/icon";
import { Avatar } from "../../../shared/components/avatar/avatar";
import { Separator } from "../../../shared/directives/separator";
import { LogoutService } from "../../../core/services/logout.service";
import { AccountService } from "../../../core/services/account.service";

@Component({
  imports: [TranslocoPipe, Icon, Avatar, RouterLink, Separator],
  selector: "app-user-menu",
  styleUrl: "./user-menu.css",
  templateUrl: "./user-menu.html",
})
export class UserMenu {
  logoutService = inject(LogoutService);
  accountService = inject(AccountService);
}
