import { Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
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
import { SidenavMenu } from "./sidenav-menu/sidenav-menu";
import { FormsModule } from "@angular/forms";
import { SingleOption } from "../../shared/components/lists/single-list/single-option";
import { SingleList } from "../../shared/components/lists/single-list/single-list";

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
    SingleList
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
  dialogService = inject(DialogHostService);

  private cartProductNum = signal<number>(0);

  get getCartProductNum() {
    return this.cartProductNum();
  }

  get getUICartProductNum() {
    return this.cartProductNum() >= 9 ? "+9" : this.cartProductNum().toString();
  }

  openSidenav() {
    this.dialogService.openDialog(SidenavMenu);
  }
}
