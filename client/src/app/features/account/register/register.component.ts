import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { account } from "../../../core/services/account.service";
import { themeToggle } from "../../../core/services/themeToggle.service";

@Component({
  imports: [TranslocoPipe, MatButtonModule, RouterLink, FormsModule],
  selector: "app-register",
  styleUrl: "./register.component.css",
  templateUrl: "./register.component.html",
})
export class RegisterComponent {
  oAuthLogin = inject(account);
  themeToggle = inject(themeToggle);

  onBasicRegistration() {}
}
