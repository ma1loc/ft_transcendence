import { Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatBadgeModule } from "@angular/material/badge";
import { MatMenuModule } from "@angular/material/menu";
import { MatSidenavModule } from "@angular/material/sidenav";
import { ThemeToggleService } from "../../core/services/theme-toggle.service";
import { TranslocoPipe } from "@jsverse/transloco";
import { languageService } from "../../core/services/language.service";

@Component({
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    TranslocoPipe,
    MatMenuModule,
    MatSidenavModule,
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

  private cartProductNum = signal<number>(0);

  get getCartProductNum() {
    return this.cartProductNum();
  }

  get getUICartProductNum() {
    return this.cartProductNum() >= 9 ? "+9" : this.cartProductNum().toString();
  }
}
