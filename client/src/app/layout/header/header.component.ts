import { Component, inject, signal } from "@angular/core";
// TODO: NEED TO KNOW
// >> Routing:
import { RouterLink } from "@angular/router";
// >> Material:
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatBadgeModule } from "@angular/material/badge";
import { MatMenuModule, MatMenu } from "@angular/material/menu";
import { MatSidenavModule } from "@angular/material/sidenav";
import { themeToggle } from "../../core/services/themeToggle.service";
// >> Transloco:
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
// -------------------------------------------------------

@Component({
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    TranslocoPipe,
    MatMenu,
    MatMenuModule,
    MatSidenavModule,
  ],

  selector: "app-header",
  styleUrl: "./header.component.css",
  templateUrl: "./header.component.html",
})
export class HeaderComponent {
  // >> true = Dark-mod(default) | false = Light-mod
  themeToggle = inject(themeToggle);
  darkLogoUrl = "/logo/souqcraft-logo-dark.svg";
  lightLogoUrl = "/logo/souqcraft-logo-light.svg";

  // TODO: CHECK.
  private cartProdectNum = signal<number>(3);

  get getCartProdectNum() {
    return this.cartProdectNum();
  }

  get getUICartPrfodectNum() {
    return this.cartProdectNum() >= 9 ? "+9" : this.cartProdectNum().toString();
  }

  private translocoServ = inject(TranslocoService);

  // >> language
  ChangeLang(lang: string): void {
    this.translocoServ.setActiveLang(lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }

  // >> theme
  ChangeTheme(): void {
    this.themeToggle.themeToggle.set(!this.themeToggle.themeToggle());
    document.documentElement.classList.toggle("dark", this.themeToggle.themeToggle());
  }
}
