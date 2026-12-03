import { Component, computed, inject, OnInit, linkedSignal } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
import { ProductItem } from './product-item/product-item';
import { FilterDialog } from './filter-dialog/filter-dialog';
import { TranslocoPipe } from '@jsverse/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { languageService } from '../../core/services/language.service';
import { DialogHostService } from '../../core/services/dialog-host.service';
import { Icon } from '../../shared/components/icon/icon';
import { Button } from '../../shared/components/button/button';
import { Menu } from '../../shared/components/menu/menu';
import { Paginator } from '../../shared/components/paginator/paginator';
import { InputField } from '../../shared/directives/input';
import { SingleList } from "../../shared/components/lists/single-list/single-list";
import { SingleOption } from "../../shared/components/lists/single-list/single-option";
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PAGE_SIZES } from '../../shared/models/shop-params';
import { fromQueryParams } from '../../shared/utils/shop-query-params';
import { SignalrService } from '../../core/services/signalr.service';

@Component({
  imports: [
    ProductItem,
    TranslocoPipe,
    FormsModule,
    ReactiveFormsModule,
    Icon,
    Button,
    Menu,
    Paginator,
    InputField,
    SingleList,
    SingleOption,
],
  selector: "app-shop",
  styleUrl: "./shop.css",
  templateUrl: "./shop.html",
})
export class Shop implements OnInit {
  private dialogService = inject(DialogHostService);
  private route = inject(ActivatedRoute);
  sortOptions = [
    { name: 'shop.sortOptions.alphabetical', value: 'name' },
    { name: 'shop.sortOptions.priceAsc', value: 'priceAsc' },
    { name: 'shop.sortOptions.priceDesc', value: 'priceDesc' },
  ];

  pageSizeOptions = PAGE_SIZES;

  languageService = inject(languageService);

  shopService = inject(ShopService);
  private signalrService = inject(SignalrService);

  // The text in the search field. It starts as the applied search and goes
  // back to it after every change (a chip, "Clear search and filters")
  query = linkedSignal({
    source: this.shopService.shopParams,
    computation: (params) => params.search,
  });

  // The name of the current order, for the Sort button
  sortLabel = computed(() => {
    const sort = this.shopService.shopParams().sort;
    return (this.sortOptions.find((option) => option.value === sort) ?? this.sortOptions[0]).name;
  });

  // The key of the count line: "194 products", or "8 results for “phone”"
  countKey = computed(() => {
    const one = this.shopService.productsCount() === 1;
    if (this.shopService.shopParams().search) {
      return one ? "shop.resultsOne" : "shop.results";
    }
    return one ? "shop.countOne" : "shop.count";
  });

  // The number on the Filters button: the applied categories + brands
  filterCount = computed(() => {
    const params = this.shopService.shopParams();
    return params.types.length + params.brands.length;
  });

  // Nothing to show while the products load: grey cards instead
  showSkeleton = computed(() => this.shopService.loading() && this.shopService.productList().length === 0);
  skeletonCards = Array.from({ length: 12 }, (_, index) => index);

  constructor() {
    // The address is the state. Each new address (a filter, a page, Back,
    // a shared link) gives new params, and the page loads them
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((query) => {
      const params = fromQueryParams(query);
      this.shopService.shopParams.set(params);
      this.shopService.getProducts(params);
    });

    // A product of this page changed: the page loads again
    this.signalrService.productUpdated
      .pipe(takeUntilDestroyed())
      .subscribe((event) => {
        const products = this.shopService.productList();
        const onPage = products.some((product) => product.id === event.id);
        if (onPage) {
          this.shopService.getProducts(this.shopService.shopParams());
        }
      });

    // A new or deleted product can change the list, the brands and the types
    this.signalrService.productCreated
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.reloadAll());
    this.signalrService.productDeleted
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.reloadAll());

    // A deleted seller's products leave the shop
    this.signalrService.sellerDeleted
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.shopService.getProducts(this.shopService.shopParams());
      });

    // The product list and filter options may have changed while disconnected
    this.signalrService.reconnected
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.reloadAll());
  }

  private reloadAll() {
    this.shopService.getProducts(this.shopService.shopParams());
    this.shopService.getBrands();
    this.shopService.getTypes();
  }

  ngOnInit(): void {
    this.shopService.getBrands();
    this.shopService.getTypes();
  }

  // The × of a chip removes that one filter, at once
  removeSearch() {
    this.shopService.changeParams({ search: "" });
  }

  removeType(type: string) {
    const types = this.shopService.shopParams().types.filter((item) => item !== type);
    this.shopService.changeParams({ types });
  }

  removeBrand(brand: string) {
    const brands = this.shopService.shopParams().brands.filter((item) => item !== brand);
    this.shopService.changeParams({ brands });
  }

  resetFilters() {
    this.shopService.changeParams({ search: "", types: [], brands: [] });
  }

  onPageChange(pageIndex: number) {
    this.shopService.changeParams({ pageIndex });
  }

  onSearchChange() {
    this.shopService.changeParams({ search: this.query().trim() });
  }

  // "Try again" in the error box: the same page again
  retry() {
    this.shopService.getProducts(this.shopService.shopParams());
  }

  openFiltersDialog() {
    this.dialogService.openDialog(FilterDialog);
  }

  onSortChange(sort: string) {
    this.shopService.changeParams({ sort });
  }

  onPageSizeChange(pageSize: number) {
    const params = this.shopService.shopParams();
    // Stay on the page that has the first product you were looking at
    const firstProduct = params.pageIndex * params.pageSize;
    this.shopService.changeParams({ pageSize, pageIndex: Math.floor(firstProduct / pageSize) });
  }
}
