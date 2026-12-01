import { Component, computed, DestroyRef, effect, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { HttpErrorResponse } from "@angular/common/http";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { Subscription } from "rxjs";
import { AccountService } from "../../core/services/account.service";
import { FollowsService } from "../../core/services/follows.service";
import { SignalrService } from "../../core/services/signalr.service";
import { SELLER_PAGE_SIZE, ShopService } from "../../core/services/shop.service";
import { Seller } from "../../shared/models/seller";
import { Product } from "../../shared/models/product";
import { Avatar } from "../../shared/components/avatar/avatar";
import { Button } from "../../shared/components/button/button";
import { EmptyState } from "../../shared/components/empty-state/empty-state";
import { Icon } from "../../shared/components/icon/icon";
import { IconButton } from "../../shared/components/icon-button/icon-button";
import { Menu } from "../../shared/components/menu/menu";
import { Separator } from "../../shared/directives/separator";
import { Paginator } from "../../shared/components/paginator/paginator";
import { ProductItem } from "../shop/product-item/product-item";

@Component({
  selector: "app-seller-profile",
  imports: [TranslocoPipe, RouterLink, Avatar, Button, EmptyState, Icon, IconButton, Menu, Separator, Paginator, ProductItem],
  templateUrl: "./seller-profile.html",
  styleUrl: "./seller-profile.css",
})
export class SellerProfile {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private shopService = inject(ShopService);
  private accountService = inject(AccountService);
  private followsService = inject(FollowsService);
  private signalrService = inject(SignalrService);

  // null while it loads
  seller = signal<Seller | null>(null);

  // true when this is your own page
  isMine = computed(() => {
    const user = this.accountService.currentUser();
    return !!user && this.seller()?.id === user.id;
  });

  // true while the seller is online (the hub's list of online ids)
  isOnline = computed(() => {
    const seller = this.seller();
    return !!seller && this.signalrService.onlineUserIds().includes(seller.id);
  });

  // The products of the page that is shown
  products = signal<Product[]>([]);

  // The page that is shown, from 0
  pageIndex = signal(0);
  pageSize = SELLER_PAGE_SIZE;

  // true while a page of products loads
  loading = signal(false);

  // Nothing to show while the first page loads: 6 grey cards instead
  showSkeleton = computed(() => this.loading() && this.products().length === 0);
  skeletonCards = [1, 2, 3, 4, 5, 6];

  // true while Follow or Following waits for the API
  followBusy = signal(false);

  // The seller id in the address
  private id = signal("");
  private request?: Subscription;
  private productsRequest?: Subscription;

  constructor() {
    // The id in the address. A new id (the header link) loads again
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.load(params.get("id") ?? "");
    });

    // Leaving the page stops the requests that are still running
    inject(DestroyRef).onDestroy(() => {
      this.request?.unsubscribe();
      this.productsRequest?.unsubscribe();
    });

    // Join this seller's group while the page is open and the connection is up.
    // A new id or leaving the page: onCleanup leaves the old group first.
    // Back after a lost connection: the hub forgot the group, so it joins again
    effect((onCleanup) => {
      const id = this.id();
      const state = this.signalrService.connectionState();
      if (!id || state !== "connected") {
        return;
      }

      this.signalrService.joinSellerPage(id);
      onCleanup(() => {
        if (this.signalrService.connectionState() === "connected") {
          this.signalrService.leaveSellerPage(id);
        }
      });
    });

    // This seller changed (name, photo, followers) or was deleted (404: not found)
    this.signalrService.sellerUpdated
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.loadIfThisSeller(event.id));
    this.signalrService.sellerDeleted
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.loadIfThisSeller(event.id));

    // This seller added, edited or deleted a product: the list and count change
    this.signalrService.productCreated
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.loadIfThisSeller(event.ownerId));
    this.signalrService.productUpdated
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.loadIfThisSeller(event.ownerId));
    this.signalrService.productDeleted
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.loadIfThisSeller(event.ownerId));

    // Back after a lost connection: the page may be old
    this.signalrService.reconnected
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.load(this.id()));
  }

  private loadIfThisSeller(sellerId: string | null) {
    if (sellerId === this.id()) {
      this.load(this.id());
    }
  }

  private load(id: string) {
    this.id.set(id);
    this.request?.unsubscribe();
    this.seller.set(null);
    this.products.set([]);
    this.pageIndex.set(0);

    this.request = this.shopService
      .getSeller(id)
      .subscribe({
        next: (seller) => {
          this.seller.set(seller);
          this.loadProducts();
        },
        error: (error: HttpErrorResponse) => this.showError(error),
      });
  }

  // The products of the page in pageIndex
  private loadProducts() {
    this.productsRequest?.unsubscribe();
    this.loading.set(true);

    this.productsRequest = this.shopService
      .getSellerProducts(this.id(), this.pageIndex())
      .subscribe({
        next: (page) => {
          this.products.set(page.data);
          this.loading.set(false);
        },
        // The error interceptor already opens the error page
        error: () => {
          this.products.set([]);
          this.loading.set(false);
        },
      });
  }

  // 404: no such user. Any other error: the server error page
  private showError(error: HttpErrorResponse) {
    if (error.status === 404) {
      this.router.navigateByUrl("/not-found");
      return;
    }

    this.router.navigateByUrl("/server-error");
  }

  // The paginator: load the new page, and go back to the top
  onPageChange(pageIndex: number) {
    this.pageIndex.set(pageIndex);
    this.loadProducts();
    window.scrollTo({ top: 0 });
  }

  // Follow or Following: the request, then the new state
  toggleFollow(seller: Seller) {
    this.followBusy.set(true);

    if (seller.isFollowing) {
      this.followsService
        .unfollow(seller.id)
        .subscribe({
          next: () => this.showFollowing(seller, false),
          // The button keeps its old state; the user can click again
          error: () => this.followBusy.set(false),
        });
    } else {
      this.followsService
        .follow(seller.id)
        .subscribe({
          next: () => this.showFollowing(seller, true),
          error: () => this.followBusy.set(false),
        });
    }
  }

  // The new state, and the count up or down by 1
  private showFollowing(seller: Seller, isFollowing: boolean) {
    const change = isFollowing ? 1 : -1;
    this.seller.set({
      ...seller,
      isFollowing: isFollowing,
      followerCount: seller.followerCount + change,
    });
    this.followBusy.set(false);
  }

  // The empty state's button, on your own page: open the product form
  newProduct() {
    this.router.navigateByUrl("/products/new");
  }

  // The empty state's button, for a visitor: open the shop
  goToShop() {
    this.router.navigateByUrl("/shop");
  }
}
