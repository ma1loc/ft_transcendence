import { Component, inject, OnInit, signal } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
import { Product } from '../../shared/models/product';
import { ProductItem } from './product-item/product-item';
import { MatIcon } from '@angular/material/icon';
import { MatAnchor } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { FilterDialog } from './filter-dialog/filter-dialog';

@Component({
  imports: [ProductItem, MatIcon, MatAnchor],
  selector: "app-shop",
  styleUrl: "./shop.css",
  templateUrl: "./shop.html",
})
export class Shop implements OnInit {
  private dialogService = inject(MatDialog);
  private selectedBrands: string[] = [];
  private selectedTypes: string[] = [];

  shopService = inject(ShopService);

  ngOnInit(): void {
    this.shopService.getProducts();
    this.shopService.getBrands();
    this.shopService.getTypes();
  }

  openFiltersDialog() {
    const dialogRef = this.dialogService.open(FilterDialog, {
      minWidth: '500px',
      data: {
        selectedBrands: this.selectedBrands,
        selectedTypes: this.selectedTypes
      }
    })
    dialogRef.afterClosed().subscribe({
      next: response => {
        if (response) {
          this.selectedBrands = response.selectedBrands;
          this.selectedTypes = response.selectedTypes;
          this.shopService.getProducts(this.selectedBrands, this.selectedTypes);
        }
      }
    })
  }
}
