import { inject, Service } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { Order, OrdersPage } from "../../shared/models/order";

@Service()
export class OrderService {
  private http = inject(HttpClient);
  private basedUrl = environment.ApiUrl;

  getOrders(pageIndex: number, pageSize: number) {
    return this.http.get<OrdersPage>(this.basedUrl + "orders?pageIndex=" + pageIndex + "&pageSize=" + pageSize);
  }

  getOrder(id: number) {
    return this.http.get<Order>(this.basedUrl + "orders/" + id);
  }

}
