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
import { TranslocoPipe } from "@jsverse/transloco";
import { languageService } from "../../core/services/language.service";
// -------------------------------------------------------

/*
	Angular Reactive Forms
    - FormBuilder, ReactiveFormsModule, and Validators from '@angular/forms'
    - define Reactive Form on the <form>
    - formControlName -> into the inputs <input> 
*/

// template variable
// redirection / callback route in Angula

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
  themeToggle = inject(themeToggle);
  languageService = inject(languageService);

  darkLogoUrl = "/logo/souqcraft-logo-dark.svg";
  lightLogoUrl = "/logo/souqcraft-logo-light.svg";

  // TODO: CHECK.
  private cartProductNum = signal<number>(0);

  get getCartProductNum() {
    return this.cartProductNum();
  }

  get getUICartProductNum() {
    return this.cartProductNum() >= 9 ? "+9" : this.cartProductNum().toString();
  }

}
