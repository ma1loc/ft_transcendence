import { Component, inject, OnInit, signal } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
import { Product } from '../../shared/models/product';
import { ProductItem } from './product-item/product-item';
import { MatIcon } from '@angular/material/icon';
import { MatAnchor } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { FilterDialog } from './filter-dialog/filter-dialog';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { MatSelectionList, MatListOption, MatSelectionListChange } from '@angular/material/list';

@Component({
  imports: [ProductItem, MatIcon, MatAnchor, MatMenuTrigger, MatMenu, MatSelectionList, MatListOption],
  selector: "app-shop",
  styleUrl: "./shop.css",
  templateUrl: "./shop.html",
})
export class Shop implements OnInit {
  private dialogService = inject(MatDialog);
  selectedBrands: string[] = [];
  selectedTypes: string[] = [];
  selectedSort = 'name';
  sortOptions = [
    { name: 'Alphabetical', value: 'name' },
    { name: 'Price: Low-High', value: 'priceAsc' },
    { name: 'Price: High-Low', value: 'priceDesc' },
  ];

  shopService = inject(ShopService);

  ngOnInit(): void {
    this.shopService.getProducts();
    this.shopService.getBrands();
    this.shopService.getTypes();
  }

  onSortChange(event: MatSelectionListChange) {
    const selectedOption = event.options[0];
    if (selectedOption) {
      this.selectedSort = selectedOption.value;
      this.shopService.getProducts(this.selectedBrands, this.selectedTypes, this.selectedSort);
    }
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
          this.shopService.getProducts(this.selectedBrands, this.selectedTypes, this.selectedSort);
        }
      }
    })
  }
}
