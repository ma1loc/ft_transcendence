import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";
import { languageService } from "../../../core/services/language.service";
import { AccountService } from "../../../core/services/account.service";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { Menu } from "../../../shared/components/menu/menu";
import { FormsModule } from "@angular/forms";
import { SingleList } from "../../../shared/components/lists/single-list/single-list";
import { SingleOption } from "../../../shared/components/lists/single-list/single-option";

@Component({
  imports: [
    RouterLink,
    TranslocoPipe,
    Icon,
    IconButton,
    Menu,
    FormsModule,
    SingleList,
    SingleOption
  ],
  selector: "app-sidenav-menu",
  styleUrl: "./sidenav-menu.css",
  templateUrl: "./sidenav-menu.html",
})
export class SidenavMenu {
  dialogService = inject(DialogHostService);
  themeToggleService = inject(ThemeToggleService);
  languageService = inject(languageService);
  currentUser = inject(AccountService);

  // TODO: read it from the cart service when it exists (the header has the same stub)
  cartProductNum = "0";

  close() {
    this.dialogService.close();
  }
}
