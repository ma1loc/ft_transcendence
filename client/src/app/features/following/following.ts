import { Component, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { AccountService } from "../../core/services/account.service";
import { FollowsService } from "../../core/services/follows.service";
import { FollowedShop } from "../../shared/models/followed-shop";
import { Follower } from "../../shared/models/follower";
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
  private route = inject(ActivatedRoute);
  private accountService = inject(AccountService);
  private followsService = inject(FollowsService);

  // The shops I follow, newest first
  shops = signal<FollowedShop[]>([]);

  // The users who follow my shop, newest first
  followers = signal<Follower[]>([]);

  // From the address: /following?show=followers
  showFollowers = signal(false);

  // true while the list loads: no empty state yet
  loading = signal(true);

  // true while an Unfollow request runs: one at a time
  busy = signal(false);

  constructor() {
    // The address is the tab: a click on a tab, Back, a reload
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((query) => {
        this.showFollowers.set(query.get("show") === "followers");
        if (this.showFollowers()) {
          this.loadFollowers();
        } else {
          this.loadShops();
        }
      });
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

  loadFollowers() {
    this.loading.set(true);

    this.followsService
      .getFollowers()
      .subscribe({
        next: (page) => {
          this.followers.set(page.data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  // The tabs: the Following tab is left out of the address (null)
  showFollowingTab() {
    this.router.navigate(["/following"]);
  }

  showFollowersTab() {
    this.router.navigate(["/following"], { queryParams: { show: "followers" } });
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

  // The empty state's button, on the Following tab
  goToShop() {
    this.router.navigateByUrl("/shop");
  }

  // The empty state's button, on the Followers tab: my own seller page
  openMyPage() {
    const user = this.accountService.currentUser();
    if (user) {
      this.router.navigate(["/sellers", user.id]);
    }
  }
}
