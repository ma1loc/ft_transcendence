import { inject, Service } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { Order, OrderCounts,  } from "../../shared/models/order";
import { Pagination } from "../../shared/models/pagination";

@Service()
export class OrderService {
  private http = inject(HttpClient);
  private basedUrl = environment.ApiUrl;

  getOrders(pageIndex: number, pageSize: number, status: string) {
    return this.http.get<Pagination<Order>>(this.basedUrl + "orders?pageIndex=" +
      pageIndex + "&pageSize=" + pageSize + "&status=" + status);
  }

  getOrder(id: number) {
    return this.http.get<Order>(this.basedUrl + "orders/" + id);
  }

  getCount() {
    return this.http.get<OrderCounts>(this.basedUrl + "orders/counts")
  }
}
