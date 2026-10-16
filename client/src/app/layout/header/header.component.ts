import { Component, inject } from '@angular/core';
// TODO: NEED TO KNOW
// >> Routing:
import { RouterLink } from '@angular/router';
// >> Material:
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule, MatMenu } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
// >> Transloco:
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgOptimizedImage } from '@angular/common';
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
    NgOptimizedImage
],

  selector: 'app-header',
  styleUrl: './header.component.css',
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  // >> true = Dark-mod(default) | false = Light-mod
  themeToggle = false;
  darkLogoUrl = "/images/souqcraft-logo-dark.svg";
  lightLogoUrl = "/images/souqcraft-logo-light.svg";
  private translocoServ = inject(TranslocoService);

  // >> language
  ChangeLang(lang: string): void {
    this.translocoServ.setActiveLang(lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }

  // >> theme
  ChangeTheme(): void {
    this.themeToggle = !this.themeToggle;
    document.documentElement.classList.toggle('dark', this.themeToggle);
  }
}
