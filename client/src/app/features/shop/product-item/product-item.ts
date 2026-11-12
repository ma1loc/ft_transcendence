import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../../../shared/models/product';
import { CurrencyPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../../shared/components/icon/icon';
import { Button } from '../../../shared/components/button/button';

@Component({
  imports: [
    CurrencyPipe,
    TranslocoPipe,
    Icon,
    Button,
    RouterLink,
],
  selector: 'app-product-item',
  styleUrl: './product-item.css',
  templateUrl: './product-item.html',
})
export class ProductItem {
  product = input.required<Product>();
  private router = inject(Router);

  // A click on the card opens the product. The name (a link) and the button
  // do their own job, so the card skips their clicks. Selecting text is not a click
  openProduct(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.closest("a, button") || window.getSelection()?.toString()) return;
    this.router.navigate(["/shop", this.product().id]);
  }
}
