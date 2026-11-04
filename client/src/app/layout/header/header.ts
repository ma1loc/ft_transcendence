import { Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { MatMenuModule } from "@angular/material/menu";
import { MatSidenavModule } from "@angular/material/sidenav";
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
import { MenuItem } from "../../shared/components/menu-item/menu-item";

@Component({
  imports: [
    RouterLink,
    TranslocoPipe,
    MatMenuModule,
    MatSidenavModule,
    UserMenu,
    Icon,
    Button,
    IconButton,
    Avatar,
    Menu,
    MenuItem,
    IconButton,
],

  selector: "app-header",
  styleUrl: "./header.css",
  templateUrl: "./header.html",
})
export class Header {
  themeToggleService = inject(ThemeToggleService);
  languageService = inject(languageService);
  darkLogoUrl = "/logo/souqcraft-logo-dark.svg";
  lightLogoUrl = "/logo/souqcraft-logo-light.svg";
  currentUser = inject(AccountService);
  avatarService = inject(AvatarService);

  private cartProductNum = signal<number>(0);

  get getCartProductNum() {
    return this.cartProductNum();
  }

  get getUICartProductNum() {
    return this.cartProductNum() >= 9 ? "+9" : this.cartProductNum().toString();
  }
}
