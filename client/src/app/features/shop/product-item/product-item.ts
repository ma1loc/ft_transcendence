import { Component, input } from '@angular/core';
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
    Button
],
  selector: 'app-product-item',
  styleUrl: './product-item.css',
  templateUrl: './product-item.html',
})
export class ProductItem {
  product = input.required<Product>();
}
