import { HttpClient } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import { environment } from "../../../environments/environment";
import { Sale, SellerSalePage, SellerSaleSummary } from "../../shared/models/order";

@Service()
export class SaleService {

  private http = inject(HttpClient);
  private basedUrl = environment.ApiUrl;

  getSales(chipStatus: string, page: number, pageSize: number) {
    return this.http.get<SellerSalePage>(this.basedUrl + "orders/sales"
      + "?status=" + chipStatus
      + "&page=" + page
      + "&pageSize=" + pageSize
    );
  }

  getSalesSummary() {
    return this.http.get<SellerSaleSummary>(this.basedUrl + "orders/sales/summary")
  }

  getSale(id: number) {
    return this.http.get<Sale>(this.basedUrl + "orders/sales/" + id);
  }

  ship(id: number) {
    return this.http.post<Sale>(this.basedUrl + "orders/sales/" + id + "/ship", {})
  }

  deliver(id: number) {
    return this.http.post<Sale>(this.basedUrl + "orders/sales/" + id + "/deliver", {})
  }

  cancel(id: number) {
    return this.http.post<Sale>(this.basedUrl + "orders/sales/" + id + "/cancel", {})
  }
}
