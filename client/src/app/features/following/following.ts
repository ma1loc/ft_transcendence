import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { FollowsService } from "../../core/services/follows.service";
import { FollowedShop } from "../../shared/models/followed-shop";
import { Avatar } from "../../shared/components/avatar/avatar";
import { EmptyState } from "../../shared/components/empty-state/empty-state";

@Component({
  selector: "app-following",
  imports: [TranslocoPipe, RouterLink, Avatar, EmptyState],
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

  // The empty state's button
  goToShop() {
    this.router.navigateByUrl("/shop");
  }
}
