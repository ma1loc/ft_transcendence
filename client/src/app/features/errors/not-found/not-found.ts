import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { TranslocoPipe } from "@jsverse/transloco";
import { ErrorPage } from "../../../shared/components/error-page/error-page";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { InputField } from "../../../shared/directives/input";

@Component({
  selector: "app-not-found",
  imports: [RouterLink, FormsModule, TranslocoPipe, ErrorPage, Button, Icon, InputField],
  templateUrl: "./not-found.html",
  styleUrl: "./not-found.css",
})
export class NotFound {
  private router = inject(Router);
  query = signal("");

  // Like the home page search: only q in the address, an empty search is /shop
  search() {
    this.router.navigate(["/shop"], { queryParams: { q: this.query().trim() || null } });
  }
}