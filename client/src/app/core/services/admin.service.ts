import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import { environment } from "../../../environments/environment";
import { Pagination } from "../../shared/models/pagination";
import { AdminOrder, AdminOrderStatus, AdminRole, AdminUser } from "../../shared/models/admin";

export const ADMIN_PAGE_SIZE = 10;

@Service()
export class AdminService {

  private http = inject(HttpClient);
  private basedUrl = environment.ApiUrl;

  getUsers(search: string, pageIndex: number) {
    let params = new HttpParams()
      .set("pageIndex", pageIndex + 1)
      .set("pageSize", ADMIN_PAGE_SIZE);
    if (search) params = params.set("search", search);
    return this.http.get<Pagination<AdminUser>>(this.basedUrl + "admin/users", { params });
  }

  changeRole(id: string, role: AdminRole) {
    return this.http.put<void>(this.basedUrl + "admin/users/" + id + "/role", { role });
  }

  deleteUser(id: string) {
    return this.http.delete<void>(this.basedUrl + "admin/users/" + id);
  }

  getOrders(status: AdminOrderStatus | null, pageIndex: number) {
    let params = new HttpParams()
      .set("pageIndex", pageIndex + 1)
      .set("pageSize", ADMIN_PAGE_SIZE);
    if (status) params = params.set("status", status);
    return this.http.get<Pagination<AdminOrder>>(this.basedUrl + "admin/orders", { params });
  }

  refundOrder(id: number) {
    return this.http.post<{ status: string }>(this.basedUrl + "admin/orders/" + id + "/refund", {});
  }
}
