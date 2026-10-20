import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Pagination } from '../../shared/models/pagination';
import { Product } from '../../shared/models/product';

// TODO: CHECK(anguler swap between dev/prod)
import { environment } from '../../../environments/environment';	

@Injectable({
	providedIn: 'root'
})
export class ShopService {
  // TODO: NEED TO CHANGE LATER ON!!!!!!
  private http: HttpClient = inject(HttpClient);
  private baseUrl: string = environment.ApiUrl;

  getProducts() {
    return this.http.get<Pagination<Product>>(this.baseUrl + 'products?pageSize=25');
  }
}
