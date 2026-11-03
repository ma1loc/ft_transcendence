import { Component, inject, OnInit } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
import { ProductItem } from './product-item/product-item';
import { FilterDialog } from './filter-dialog/filter-dialog';
import { ShopParams } from '../../shared/models/shopParms';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatInput, MatFormField, MatLabel } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { languageService } from '../../core/services/language.service';
import { DialogHostService } from '../../core/services/dialog-host.service';
import { Icon } from '../../shared/components/icon/icon';
import { Button } from '../../shared/components/button/button';
import { Menu } from '../../shared/components/menu/menu';
import { ListOption } from '../../shared/components/list-option/list-option';
import { ItemList } from '../../shared/components/item-list/item-list';

@Component({
  imports: [
    ProductItem,
    MatPaginator,
    TranslocoPipe,
    MatInput,
    MatFormField,
    MatLabel,
    FormsModule,
    ReactiveFormsModule,
    Icon,
    Button,
    Menu,
    ListOption,
    ItemList
],
  selector: "app-shop",
  styleUrl: "./shop.css",
  templateUrl: "./shop.html",
})
export class Shop implements OnInit {
  private dialogService = inject(DialogHostService);
  sortOptions = [
    { name: 'shop.sortOptions.alphabetical', value: 'name' },
    { name: 'shop.sortOptions.priceAsc', value: 'priceAsc' },
    { name: 'shop.sortOptions.priceDesc', value: 'priceDesc' },
  ];

  languageService = inject(languageService);

  shopService = inject(ShopService);

  ngOnInit(): void {
    this.shopService.getProducts(this.shopService.shopParams);
    this.shopService.getBrands();
    this.shopService.getTypes();
  }

  resetFilters() {
    this.shopService.shopParams = new ShopParams();
    this.shopService.getProducts(this.shopService.shopParams);
  }

  handlePageEvent(event: PageEvent) {
    this.shopService.shopParams.pageSize = event.pageSize;
    this.shopService.shopParams.pageIndex.set(event.pageIndex);
    this.shopService.getProducts(this.shopService.shopParams);
  }

  onSearchChange() {
    this.shopService.shopParams.pageIndex.set(0);
    this.shopService.getProducts(this.shopService.shopParams);
  }

  openFiltersDialog() {
    this.dialogService.openDialog(FilterDialog);
  }

onSortChange(sort: string) {
  this.shopService.shopParams.sort = sort;
  this.shopService.getProducts(this.shopService.shopParams);
}
}
