import { Component, computed, inject } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { ThemeToggleService } from "../../core/services/theme-toggle.service";
import { TranslocoPipe } from "@jsverse/transloco";
import { languageService } from "../../core/services/language.service";
import { AccountService } from "../../core/services/account.service";
import { AvatarService } from "../../core/services/avatar.service";
import { UserMenu } from "./user-menu/user-menu";
import { Icon } from "../../shared/components/icon/icon";
import { Button } from "../../shared/components/button/button";
import { IconButton } from "../../shared/components/icon-button/icon-button";
import { Avatar } from "../../shared/components/avatar/avatar";
import { Menu } from "../../shared/components/menu/menu";
import { DialogHostService } from "../../core/services/dialog-host.service";
import { CartService } from "../../core/services/cart.service";
import { SidenavMenu } from "./sidenav-menu/sidenav-menu";
import { FormsModule } from "@angular/forms";
import { SingleOption } from "../../shared/components/lists/single-list/single-option";
import { SingleList } from "../../shared/components/lists/single-list/single-list";
import { Logo } from "../../shared/logo/logo";
import { BusyService } from "../../core/services/busy.service";
import { NotificationBell } from "./notification-bell/notification-bell";

@Component({
  imports: [
    RouterLink,
    TranslocoPipe,
    UserMenu,
    Icon,
    Button,
    IconButton,
    Avatar,
    Menu,
    FormsModule,
    SingleOption,
    SingleList,
    Logo,
    RouterLinkActive,
    NotificationBell
],

  selector: "app-header",
  styleUrl: "./header.css",
  templateUrl: "./header.html",
})
export class Header {
  themeToggleService = inject(ThemeToggleService);
  languageService = inject(languageService);
  currentUser = inject(AccountService);
  avatarService = inject(AvatarService);
  dialogService = inject(DialogHostService);
  private cartService = inject(CartService);
  busyService = inject(BusyService);

  // All the items of the cart (a visitor, or a cart not loaded yet: 0)
  cartCount = this.cartService.count;

  // null hides the badge (IconButton shows it only when it's not null)
  cartBadge = computed(() => {
    const count = this.cartCount();
    if (count === 0) return null;
    return count > 9 ? "9+" : count;
  });

  openSidenav() {
    this.dialogService.openDialog(SidenavMenu);
  }
}
