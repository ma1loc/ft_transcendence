import { Component, inject, OnInit, signal } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
import { Product } from '../../shared/models/product';
import { ProductItem } from './product-item/product-item';

@Component({
  imports: [ProductItem],
  selector: "app-shop",
  styleUrl: "./shop.css",
  templateUrl: "./shop.html",
})
export class Shop implements OnInit {
  private shopService = inject(ShopService);
  products = signal<Product[]>([]);

  ngOnInit(): void {
    this.shopService.getProducts().subscribe({
      next: (response) => this.products.set(response.data),
      error: (error) => console.log(error),
    });
  }
}
