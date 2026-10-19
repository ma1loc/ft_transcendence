import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { themeToggle } from "../../../core/services/themeToggle.service";
import { RouterLink } from "@angular/router";
import { account } from "../../../core/services/account.service";

@Component({
  imports: [TranslocoPipe, FormsModule, MatButtonModule, RouterLink],
  selector: "app-login",
  styleUrl: "./login.component.css",
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  themeToggel = inject(themeToggle);
  oAuthLogin = inject(account);
  userEmail: string = "";
  userPass: string = "";

  onBasicSignIn() {
    console.log("it's logged in successfully");
    console.log(`userEmil: ${this.userEmail}\nuserPass: ${this.userPass}`);
  }
}
