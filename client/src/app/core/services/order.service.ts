import { inject, Service } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { Order, OrderCounts, PaymentStart, } from "../../shared/models/order";
import { Pagination } from "../../shared/models/pagination";
import { Address } from "../../shared/models/user";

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

  /*
    when 'pay()' clicked -> 'createOrder' with:
      - checkoutId: random string generated on the front-end
        help back-end know if the order is already created on DB
        if yes will just get it back, else it creates it.
      - shippingAddress: saving shipping address associated with the 'order'
        on the back-end.
  */
  createOrder(checkoutId: string, shippingAddress: Address) {
    return this.http.post<Order>(this.basedUrl + "orders", { checkoutId: checkoutId, shippingAddress: shippingAddress })
  }

  /*
    it's called after the 'createOrder(...)' -> return order id number generated
    on the backend.
    ex: #'7' -> startPayment(7): request start stripe payment for order 7
    with empty body we never send amount, back-end take it from order in DB
    THEN ask stripe for payment creation for 12.00MAD for order 7
    after it return paymentIntentId that represent the payment on Stripe for order 7 and
    clientSecret it's giving to last pay step called 'confirmPayment'
    who charge the card.
  */
  startPayment(orderId: number) {
    return this.http.post<PaymentStart>(this.basedUrl + "payments/" + orderId + "/intent", {});
  }
}
