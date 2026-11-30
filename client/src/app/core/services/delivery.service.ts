import { HttpClient } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import { environment } from "../../../environments/environment";
import { DeliveryMethod } from "../../shared/models/order";

@Service()
export class DeliveryService {
  private basedUrl = environment.ApiUrl;
  private http = inject(HttpClient);

  getDeliveryMethods() {
    return this.http.get<DeliveryMethod[]>(this.basedUrl + "delivery-methods");
  }
}
