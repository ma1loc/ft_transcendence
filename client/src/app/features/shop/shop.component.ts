import { Component, inject, OnInit, signal } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
import { Product } from '../../shared/models/product';
import { ProductItemComponent } from './product-item/product-item.component';
// import { MatCard } from '@angular/material/card';

@Component({
  imports: [ProductItemComponent],
  selector: 'app-shop',
  styleUrl: './shop.component.css',
  templateUrl: './shop.component.html',
})
export class ShopComponent implements OnInit {
  private shopService = inject(ShopService);

  // TODO: KNOW
  products = signal<Product[]>([]);

  // TODO: KNOW
  ngOnInit(): void {
    this.shopService.getProducts().subscribe({
      next: (response) => this.products.set(response.data),
      error: (error) => console.log(error),
    });
  }
}
