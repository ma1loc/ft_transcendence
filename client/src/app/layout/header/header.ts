import { Component, computed, inject } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { ThemeToggleService } from "../../core/services/theme-toggle.service";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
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
  private transloco = inject(TranslocoService);
  currentUser = inject(AccountService);
  avatarService = inject(AvatarService);
  dialogService = inject(DialogHostService);
  private cartService = inject(CartService);
  busyService = inject(BusyService);

  // A visitor has no cart badge; a signed-in user's cart is unknown until it loads
  cartCount = computed<number | null>(() => {
    if (!this.currentUser.currentUser()) {
      return null;
    }
    if (!this.cartService.cart()) {
      return null;
    }
    return this.cartService.count();
  });

  cartLoadError = computed(() => !!this.currentUser.currentUser() && this.cartService.cartLoadError());

  // null hides the badge (IconButton shows it only when it's not null)
  cartBadge = computed(() => {
    if (this.cartLoadError()) {
      return "!";
    }
    const count = this.cartCount();
    if (count === null || count === 0) {
      return null;
    }
    return count > 9 ? "9+" : count;
  });

  cartAriaLabel = computed(() => {
    this.languageService.lang();

    if (!this.currentUser.currentUser()) {
      return this.transloco.translate("nav.cart");
    }

    if (this.cartLoadError()) {
      return this.transloco.translate("cart.loadError");
    }

    const count = this.cartCount();
    if (count === null) {
      return this.transloco.translate("cart.loading");
    }

    return this.transloco.translate("nav.cartItems", { count });
  });

  openSidenav() {
    this.dialogService.openDialog(SidenavMenu);
  }
}
