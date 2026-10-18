import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { themeToggle } from "../../../core/services/themeToggle.service";
import { RouterLink } from "@angular/router";
@Component({
  imports: [TranslocoPipe, FormsModule, MatButtonModule, RouterLink],
  selector: "app-login",
  styleUrl: "./login.component.css",
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  themeToggel = inject(themeToggle);
  userEmail: string = "";
  userPass: string = "";

  onBasicSignIn() {
    console.log("it's logged in successfully");
    console.log(`userEmil: ${this.userEmail}\nuserPass: ${this.userPass}`);
  }

  onGoogleSignIn() {
    console.log("it's logged in with google successfully");
  }

  on42SignIn() {
    console.log("it's logged in with 42 successfully");
  }
}
