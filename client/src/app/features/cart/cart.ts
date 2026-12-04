import { Component, computed, inject } from "@angular/core";
import { Router } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { AccountService } from "../../core/services/account.service";
import { CartService } from "../../core/services/cart.service";
import { Alert } from "../../shared/components/alert/alert";
import { EmptyState } from "../../shared/components/empty-state/empty-state";
import { OrderSummary } from "../../shared/components/order-summary/order-summary";
import { CartItem } from "./cart-item/cart-item";

@Component({
  selector: "app-cart",
  imports: [TranslocoPipe, EmptyState, CartItem, OrderSummary, Alert],
  templateUrl: "./cart.html",
  styleUrl: "./cart.css",
})
export class Cart {
  private router = inject(Router);
  private accountService = inject(AccountService);
  cartService = inject(CartService);

  // A user's cart that is not loaded yet: wait, it is not empty
  cartLoading = computed(() => !!this.accountService.currentUser() && this.cartService.cart() === null);

  // Subtotal computed directly from the returned cart lines
  subtotal = computed(() => this.cartService.items().reduce((sum, item) => sum + item.price * item.quantity, 0));

  // True when any line is unavailable or exceeds available stock
  hasStockIssue = computed(() => this.cartService.items().some((item) => item.status !== "available"));

  // 3 grey lines while the cart loads
  skeletonLines = Array.from({ length: 3 }, (_, index) => index);

  retry() {
    this.cartService.retryLoadCart();
  }

  // The button of the empty cart
  goToShop() {
    this.router.navigateByUrl("/shop");
  }
}
