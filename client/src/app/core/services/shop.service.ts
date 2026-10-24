import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Pagination } from '../../shared/models/pagination';
import { Product } from '../../shared/models/product';

import { environment } from '../../../environments/environment';	

@Injectable({
	providedIn: 'root'
})
export class ShopService {
  private http: HttpClient = inject(HttpClient);
  private baseUrl: string = environment.ApiUrl;
  productList = signal<Product[]>([]);
  types = signal<string[]>([]);
  brands = signal<string[]>([]);

  getProducts(brands?: string[], types?: string[], selectedSort?: string) {
    let params = new HttpParams();

    if (types?.length) {
      params = params.append("types", types.join(','));
    }

    if (brands?.length) {
      params = params.append('brands', brands.join(','))
    }

    if(selectedSort) {
      params = params.append('sort', selectedSort);
    }

    params = params.append('pageSize', 25);

    this.http.get<Pagination<Product>>(this.baseUrl + 'products', {params}).subscribe({
       next: (response) => {
        this.productList.set(response.data);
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
}
