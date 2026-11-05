import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Pagination } from '../../shared/models/pagination';
import { Product } from '../../shared/models/product';
import { environment } from '../../../environments/environment';	
import { ShopParams } from '../../shared/models/shopParms';
import { forkJoin, switchMap, of } from "rxjs";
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
  shopParams = new ShopParams();
  homeProducts = signal<Product[]>([]);

  getProducts(shopParams: ShopParams) {
    let params = new HttpParams();

    if (shopParams.types?.length) {
      params = params.append("types", shopParams.types.join(','));
    }

    if (shopParams.brands?.length) {
      params = params.append('brands', shopParams.brands.join(','))
    }

    if(shopParams.sort) {
      params = params.append('sort', shopParams.sort);
    }

    if (shopParams.search()) {
      params = params.append('search', shopParams.search());
    }

    params = params.append('pageSize', shopParams.pageSize);
    params = params.append('pageIndex', shopParams.pageIndex() + 1);


    this.http.get<Pagination<Product>>(this.baseUrl + 'products', {params}).subscribe({
       next: (response) => {
        this.productList.set(response.data);
        this.productsCount.set(response.count);
       },
       error: err => console.log(err.message)
    });
  }

  getBrands() {
    this.http.get<string[]>(this.baseUrl + "products/brands").subscribe({
      next: response => {
        this.brands.set(response)
      },
      error: err => console.log(err.message)
    })
  }

  getTypes() {
    this.http.get<string[]>(this.baseUrl + "products/types").subscribe({
      next: (response) => {
        this.types.set(response);
      },
      error: err => console.log(err.message)
    })
  }

  // One page of 50 products (the API's pageIndex starts at 1)
  private getHomePage(pageIndex: number) {
    const params = new HttpParams().set("pageSize", HOME_PAGE_SIZE).set("pageIndex", pageIndex);
    return this.http.get<Pagination<Product>>(this.baseUrl + "products", { params });
  }
  
  getRandomProducts(count: number) {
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
        next: (response) => this.homeProducts.set(shuffle(response.data).slice(0, count)),
        error: (err) => console.log(err.message),
      });
  }
}
