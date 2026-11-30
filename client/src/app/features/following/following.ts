import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { FollowsService } from "../../core/services/follows.service";
import { FollowedShop } from "../../shared/models/followed-shop";
import { Avatar } from "../../shared/components/avatar/avatar";
import { Button } from "../../shared/components/button/button";
import { EmptyState } from "../../shared/components/empty-state/empty-state";

@Component({
  selector: "app-following",
  imports: [TranslocoPipe, RouterLink, Avatar, Button, EmptyState],
  templateUrl: "./following.html",
  styleUrl: "./following.css",
})
export class Following {
  private router = inject(Router);
  private followsService = inject(FollowsService);

  // The shops I follow, newest first
  shops = signal<FollowedShop[]>([]);

  // true while the list loads: no empty state yet
  loading = signal(true);

  // true while an Unfollow request runs: one at a time
  busy = signal(false);

  constructor() {
    this.loadShops();
  }

  loadShops() {
    this.loading.set(true);

    this.followsService
      .getFollowedShops()
      .subscribe({
        next: (page) => {
          this.shops.set(page.data);
          this.loading.set(false);
        },
        // The error interceptor already shows the error
        error: () => this.loading.set(false),
      });
  }

  // Unfollow, then load the list again: the row is gone
  unfollow(sellerId: string) {
    this.busy.set(true);

    this.followsService
      .unfollow(sellerId)
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.loadShops();
        },
        error: () => this.busy.set(false),
      });
  }

  // The empty state's button
  goToShop() {
    this.router.navigateByUrl("/shop");
  }
}
