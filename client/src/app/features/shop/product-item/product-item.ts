import { Component, input } from '@angular/core';
import { Product } from '../../../shared/models/product';
import { MatCard, MatCardContent, MatCardActions } from '@angular/material/card';
import { CurrencyPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../../shared/components/icon/icon';
import { Button } from '../../../shared/components/button/button';

@Component({
  imports: [
    MatCard,
    MatCardContent,
    CurrencyPipe,
    MatCardActions,
    TranslocoPipe,
    Icon,
    Button
],
  selector: 'app-product-item',
  styleUrl: './product-item.css',
  templateUrl: './product-item.html',
})
export class ProductItem {
  product = input.required<Product>();
}
