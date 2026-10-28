import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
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
import { MatInput, MatFormField, MatLabel } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { languageService } from '../../core/services/language.service';
import { DialogHostService } from '../../core/services/dialog-host.service';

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
    MatInput,
    MatFormField,
    MatLabel,
    FormsModule,
    ReactiveFormsModule
],
  selector: "app-shop",
  styleUrl: "./shop.css",
  templateUrl: "./shop.html",
})
export class Shop implements OnInit {
  private dialogService = inject(DialogHostService);
  shopParams = new ShopParams();
  sortOptions = [
    { name: 'shop.sortOptions.alphabetical', value: 'name' },
    { name: 'shop.sortOptions.priceAsc', value: 'priceAsc' },
    { name: 'shop.sortOptions.priceDesc', value: 'priceDesc' },
  ];

  languageService = inject(languageService);

  shopService = inject(ShopService);

  ngOnInit(): void {
    this.shopService.getProducts(this.shopParams);
    this.shopService.getBrands();
    this.shopService.getTypes();
  }

  resetFilters() {
    this.shopParams = new ShopParams();
    this.shopService.getProducts(this.shopParams);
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
    this.shopParams.pageIndex.set(event.pageIndex);
    this.shopService.getProducts(this.shopParams);
  }

  onSearchChange() {
    this.shopParams.pageIndex.set(0);
    this.shopService.getProducts(this.shopParams);
  }

  openFiltersDialog() {
    this.dialogService.openDialog(FilterDialog);
  }
}
