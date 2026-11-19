import { Component, computed, DestroyRef, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { HttpErrorResponse } from "@angular/common/http";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { Subscription } from "rxjs";
import { AccountService } from "../../core/services/account.service";
import { ShopService } from "../../core/services/shop.service";
import { Seller } from "../../shared/models/seller";
import { Avatar } from "../../shared/components/avatar/avatar";
import { Button } from "../../shared/components/button/button";
import { EmptyState } from "../../shared/components/empty-state/empty-state";
import { Icon } from "../../shared/components/icon/icon";

@Component({
  selector: "app-seller-profile",
  imports: [TranslocoPipe, RouterLink, Avatar, Button, EmptyState, Icon],
  templateUrl: "./seller-profile.html",
  styleUrl: "./seller-profile.css",
})
export class SellerProfile {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private shopService = inject(ShopService);
  private accountService = inject(AccountService);

  // null while it loads
  seller = signal<Seller | null>(null);

  // true when this is your own page
  isMine = computed(() => {
    const user = this.accountService.currentUser();
    return !!user && this.seller()?.id === user.id;
  });

  private request?: Subscription;

  constructor() {
    // The id in the address. A new id (the header link) loads again
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.load(params.get("id") ?? "");
    });

    // Leaving the page stops a request that is still running
    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
  }

  private load(id: string) {
    this.request?.unsubscribe();
    this.seller.set(null);

    this.request = this.shopService.getSeller(id).subscribe({
      next: (seller) => this.seller.set(seller),
      error: (error: HttpErrorResponse) => this.showError(id, error),
    });
  }

  private showError(id: string, error: HttpErrorResponse) {
    if (error.status !== 404) {
      this.router.navigateByUrl("/server-error");
      return;
    }

    // 404 on your own id: you have no products yet. Your page, with 0 products
    const user = this.accountService.currentUser();
    if (user && user.id === id) {
      this.seller.set({
        id: user.id,
        displayName: user.firstName + " " + user.lastName,
        productCount: 0,
      });
      return;
    }

    this.router.navigateByUrl("/not-found");
  }

  // The empty state's button: open the product form
  newProduct() {
    this.router.navigateByUrl("/products/new");
  }
}