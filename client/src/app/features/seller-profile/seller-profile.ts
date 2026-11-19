import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { AccountService } from "../../core/services/account.service";
import { Avatar } from "../../shared/components/avatar/avatar";
import { EmptyState } from "../../shared/components/empty-state/empty-state";

@Component({
  selector: "app-seller-profile",
  imports: [TranslocoPipe, Avatar, EmptyState],
  templateUrl: "./seller-profile.html",
  styleUrl: "./seller-profile.css",
})
export class SellerProfile {
  private router = inject(Router);
  accountService = inject(AccountService);

  // The empty state's button: open the product form
  newProduct() {
    this.router.navigateByUrl("/products/new");
  }
}
