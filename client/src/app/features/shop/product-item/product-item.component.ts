import { Component, Input, input } from '@angular/core';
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
  /* TODO: CHECK
	@Input() used to provide argument during the selector called on the template
	to define the argument during call -> app-product-item[ARG]
	*/
  @Input() product?: Product;
}
