import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Pagination } from '../../shared/models/pagination';
import { Product } from '../../shared/models/product';

@Service()
export class ShopService {
  // TODO: NEED TO CHANGE LATER ON!!!!!!
  private http: HttpClient = inject(HttpClient);
  private baseUrl: string = 'https://localhost:5001/api/';

  getProducts() {
    return this.http.get<Pagination<Product>>(this.baseUrl + 'products?pageSize=25');
  }
}
