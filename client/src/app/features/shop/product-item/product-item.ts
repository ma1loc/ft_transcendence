import { finalize } from "rxjs";
import { Component, computed, inject, input, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { CurrencyPipe } from "@angular/common";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { Product } from "../../../shared/models/product";
import { Icon } from "../../../shared/components/icon/icon";
import { Button } from "../../../shared/components/button/button";
import { CartService } from "../../../core/services/cart.service";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { AccountService } from "../../../core/services/account.service";

// The API takes 1 to 99 of one product
const MAX_QUANTITY = 99;

@Component({
  imports: [CurrencyPipe, TranslocoPipe, Icon, Button, RouterLink],
  selector: "app-product-item",
  styleUrl: "./product-item.css",
  templateUrl: "./product-item.html",
})
export class ProductItem {
  product = input.required<Product>();
  private router = inject(Router);
  private cartService = inject(CartService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);
  private accountService = inject(AccountService);

  // true while the cart is saved: the button waits
  saving = signal(false);

  // true when you sell this product: Edit in place of Add to cart
  isMine = computed(() => {
    const user = this.accountService.currentUser();
    return !!user && this.product().ownerId === user.id;
  });

  // The cart has all the stock (or 99): one more is not possible
  allInCart = computed(() => {
    const product = this.product();
    return this.cartService.quantityOf(product.id) >= Math.min(product.quantityInStock, MAX_QUANTITY);
  });

  // A click on the card opens the product. The name (a link) and the button
  // do their own job, so the card skips their clicks. Selecting text is not a click
  openProduct(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.closest("a, button") || window.getSelection()?.toString()) return;
    this.router.navigate(["/shop", this.product().id]);
  }

  // One more of this product in the cart
  addToCart() {
    if (!this.accountService.currentUser()) {
      this.router.navigate(["/account/login"], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }
    const product = this.product();
    this.saving.set(true);
    this.cartService.add(product.id, 1).pipe(
      finalize(() => this.saving.set(false)),
    ).subscribe({
      next: () => {
        this.toast("product.added", toastTypes.Success);
      },
    });
  }

  private toast(key: string, type: toastTypes) {
    this.toastService.exposeToastEvent(this.transloco.translate(key), type);
  }
}
