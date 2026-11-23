import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import { environment } from "../../../environments/environment";
import { fakeGetNotifications } from "./notification.fake";

@Service()
export class NotificationService {
  private http = inject(HttpClient);
  private baseUrl = environment.ApiUrl;

  // One page of the user's notifications, newest first.
  // pageIndex starts at 1, like the API
  getNotifications(pageIndex: number, pageSize: number, unreadOnly = false) {
    let params = new HttpParams();
    params = params.append("pageIndex", pageIndex);
    params = params.append("pageSize", pageSize);
    if (unreadOnly) {
      params = params.append("unreadOnly", true);
    }

    // The API: this.http.get<Pagination<Notification>>(this.baseUrl + "notifications", { params })
    return fakeGetNotifications(params);
  }
}
