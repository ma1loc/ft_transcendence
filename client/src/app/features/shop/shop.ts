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
import { ShopParams } from '../../shared/models/shopParms';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  imports: [
    ProductItem,
    MatIcon,
    MatAnchor,
    MatMenuTrigger,
    MatMenu,
    MatSelectionList,
    MatListOption,
    MatPaginator,
    TranslocoPipe,
  ],
  selector: "app-shop",
  styleUrl: "./shop.css",
  templateUrl: "./shop.html",
})
export class Shop implements OnInit {
  private dialogService = inject(MatDialog);
  shopParams = new ShopParams();
  sortOptions = [
    { name: 'shop.sortOptions.alphabetical', value: 'name' },
    { name: 'shop.sortOptions.priceAsc', value: 'priceAsc' },
    { name: 'shop.sortOptions.priceDesc', value: 'priceDesc' },
  ];

  shopService = inject(ShopService);

  ngOnInit(): void {
    this.shopService.getProducts(this.shopParams);
    this.shopService.getBrands();
    this.shopService.getTypes();
  }

  onSortChange(event: MatSelectionListChange) {
    const selectedOption = event.options[0];
    if (selectedOption) {
      this.shopParams.sort = selectedOption.value;
      this.shopService.getProducts(this.shopParams);
    }
  }

  handlePageEvent(event: PageEvent) {
    this.shopParams.pageSize = event.pageSize;
    this.shopParams.pageIndex = event.pageIndex;
    this.shopService.getProducts(this.shopParams);
  }

  openFiltersDialog() {
    const dialogRef = this.dialogService.open(FilterDialog, {
      minWidth: '500px',
      direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
      data: {
        selectedBrands: this.shopParams.brands,
        selectedTypes: this.shopParams.types
      }
    })
    dialogRef.afterClosed().subscribe({
      next: response => {
        if (response) {
          this.shopParams.brands = response.selectedBrands;
          this.shopParams.types = response.selectedTypes;
          this.shopService.getProducts(this.shopParams);
        }
      }
    })
  }
}
