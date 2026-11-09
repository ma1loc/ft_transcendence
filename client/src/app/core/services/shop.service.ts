import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Pagination } from '../../shared/models/pagination';
import { Product } from '../../shared/models/product';
import { environment } from '../../../environments/environment';	
import { ShopParams } from '../../shared/models/shopParams';
import { map, Subscription, switchMap, of } from "rxjs";
import { shuffle } from "../../shared/utils/shuffle";

// The API's max page size (MaxPageSize in ProductSpecParams.cs)
const HOME_PAGE_SIZE = 50;

@Injectable({
	providedIn: 'root'
})
export class ShopService {
  private http: HttpClient = inject(HttpClient);
  private baseUrl: string = environment.ApiUrl;
  productList = signal<Product[]>([]);
  types = signal<string[]>([]);
  brands = signal<string[]>([]);
  productsCount = signal(0);

  // What the shop shows. Change it only with changeParams()
  shopParams = signal(new ShopParams());
  homeProducts = signal<Product[]>([]);

  // true while a page of products loads
  loading = signal(false);
  
  // true when the last page of products did not load
  error = signal(false);
  private productsRequest?: Subscription;

  // The query params the API reads. Its pageIndex starts at 1
  private toHttpParams(shopParams: ShopParams) {
    let params = new HttpParams();

    if (shopParams.types.length) {
      params = params.append("types", shopParams.types.join(","));
    }

    if (shopParams.brands.length) {
      params = params.append("brands", shopParams.brands.join(","));
    }

    if (shopParams.sort) {
      params = params.append("sort", shopParams.sort);
    }

    if (shopParams.search) {
      params = params.append("search", shopParams.search);
    }

    params = params.append("pageSize", shopParams.pageSize);
    params = params.append("pageIndex", shopParams.pageIndex + 1);
    return params;
  }

  getProducts(shopParams: ShopParams) {
    const params = this.toHttpParams(shopParams);

    // A new request stops the one before, so an old answer can't arrive last
    this.productsRequest?.unsubscribe();
    this.loading.set(true);
    this.error.set(false);

    this.productsRequest = this.http
      .get<Pagination<Product>>(this.baseUrl + "products", { params })
      .subscribe({
        next: (response) => {
          console.log(response.data, "hello");
          this.productList.set(response.data);
          this.productsCount.set(response.count);
          this.loading.set(false);
        },
        // The page shows the error, not the console (the subject forbids console errors)
        error: () => {
          this.loading.set(false);
          this.error.set(true);
        },
      });
  }

  // How many products these params find, without loading them: one page of
  // 1 product, and only the count is read
  countProducts(shopParams: ShopParams) {
    const params = this.toHttpParams({ ...shopParams, pageIndex: 0, pageSize: 1 });
    return this.http
      .get<Pagination<Product>>(this.baseUrl + "products", { params })
      .pipe(map((response) => response.count));
  }

  // The current params with some values changed. A new search, filter, sort or
  // page size starts again at page 1: pageIndex is 0 unless the change has one
  withChange(change: Partial<ShopParams>): ShopParams {
    return { ...this.shopParams(), pageIndex: 0, ...change };
  }

  // The one way to change the search, filters, sort or page
  changeParams(change: Partial<ShopParams>) {
    const next = this.withChange(change);
    this.shopParams.set(next);
    this.getProducts(next);
  }
  
  getBrands() {
    this.http.get<string[]>(this.baseUrl + "products/brands").subscribe({
      next: response => this.brands.set(response),
      error: () => this.brands.set([]),
    })
  }

  getTypes() {
    this.http.get<string[]>(this.baseUrl + "products/types").subscribe({
      next: response => this.types.set(response),
      error: () => this.types.set([]),
    })
  }

  // One page of 50 products (the API's pageIndex starts at 1)
  private getHomePage(pageIndex: number) {
    const params = new HttpParams().set("pageSize", HOME_PAGE_SIZE).set("pageIndex", pageIndex);
    return this.http.get<Pagination<Product>>(this.baseUrl + "products", { params });
  }
  
  getRandomProducts() {
    this.getHomePage(1)
      .pipe(
        switchMap((first) => {
          // Only full pages: the last page can have 3 products, not enough for 11
          const fullPages = Math.max(1, Math.floor(first.count / HOME_PAGE_SIZE));
          const page = Math.floor(Math.random() * fullPages) + 1;
          // Page 1 is already here: no second request
          return page === 1 ? of(first) : this.getHomePage(page);
        }),
      )
      .subscribe({
        next: (response) => this.homeProducts.set(shuffle(response.data)),
        error: () => this.homeProducts.set([]),
      });
  }
}
