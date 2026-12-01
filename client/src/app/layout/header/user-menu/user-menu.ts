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

  readonly userMenu = [
    {
      path: "/account/settings/profile",
      icon: "person",
      label: "profileMenu.profile",
    },
    {
      path: "/account/settings/preferences",
      icon: "settings",
      label: "profileMenu.preferences",
    },
    {
      path: "/account/settings/security",
      icon: "lock",
      label: "profileMenu.security",
    },
    {
      path: "/account/settings/api-keys",
      icon: "key",
      label: "profileMenu.apiKeys",
    },
    {
      path: "/account/my-orders",
      icon: "package",
      label: "userMenu.myOrders",
    },
    {
      path: "/account/sales",
      icon: "sell",
      label: "userMenu.sales",
    },
    {
      path: "/following",
      icon: "group",
      label: "userMenu.following",
    },
  ];
}
