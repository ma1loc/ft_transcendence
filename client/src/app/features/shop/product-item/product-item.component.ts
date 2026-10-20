import { Component, input } from '@angular/core';
import { Product } from '../../../shared/models/product';
import { MatCard, MatCardContent, MatCardActions } from '@angular/material/card';
import { CurrencyPipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  imports: [
    MatCard,
    MatCardContent,
    CurrencyPipe,
    MatCardActions,
    MatButton,
    MatIcon,
    TranslocoPipe,
  ],
  selector: 'app-product-item',
  styleUrl: './product-item.component.css',
  templateUrl: './product-item.component.html',
})
export class ProductItemComponent {
  product = input.required<Product>();
}
