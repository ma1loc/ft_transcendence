import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterLink } from "@angular/router";
import { Logo } from "../../shared/logo/logo";
import { AccountService } from "../../core/services/account.service";

@Component({
  imports: [TranslocoPipe, RouterLink, Logo],
  selector: "app-footer",
  styleUrl: "./footer.css",
  templateUrl: "./footer.html",
})
export class Footer {
  accountService = inject(AccountService);
}