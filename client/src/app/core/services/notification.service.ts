import { HttpClient, HttpParams } from "@angular/common/http";
import { effect, inject, Service, signal } from "@angular/core";
import { tap } from "rxjs";
import { environment } from "../../../environments/environment";
import { AccountService } from "./account.service";
import { Notification } from "../../shared/models/notification";
import { Pagination } from "../../shared/models/pagination";
import {
  fakeDeleteNotification,
  fakeMarkAllAsRead,
  fakeMarkAsRead,
} from "./notification.fake";

@Service()
export class NotificationService {
  private http = inject(HttpClient);
  private baseUrl = environment.ApiUrl;
  private accountService = inject(AccountService);

  // The number on the bell. 0 for a visitor
  unreadCount = signal(0);

  constructor() {
    // Runs each time the user changes: app start, log in, log out
    effect(() => {
      if (this.accountService.currentUser()) {
        this.loadUnreadCount();
      } else {
        this.unreadCount.set(0);
      }
    });
  }

  // One page of the user's notifications, newest first.
  // pageIndex starts at 1, like the API
  getNotifications(pageIndex: number, pageSize: number, unreadOnly = false) {
    let params = new HttpParams();
    params = params.append("pageIndex", pageIndex);
    params = params.append("pageSize", pageSize);
    if (unreadOnly) {
      params = params.append("unreadOnly", true);
    }

    return this.http.get<Pagination<Notification>>(this.baseUrl + "notifications", { params });
  }

  // The count of a page of unread ones = the unread number
  loadUnreadCount() {
    this.getNotifications(1, 1, true).subscribe({
      next: (page) => this.unreadCount.set(page.count),
      error: () => this.unreadCount.set(0),
    });
  }

  markAsRead(id: number) {
    // The API: this.http.put(this.baseUrl + "notifications/" + id + "/read", {})
    return fakeMarkAsRead(id).pipe(
      tap(() => this.loadUnreadCount()),
    );
  }

  // Every notification of the user, on every page
  markAllAsRead() {
    // The API: this.http.put(this.baseUrl + "notifications/read", {})
    return fakeMarkAllAsRead().pipe(
      tap(() => this.loadUnreadCount()),
    );
  }

  deleteNotification(id: number) {
    // The API: this.http.delete(this.baseUrl + "notifications/" + id)
    return fakeDeleteNotification(id).pipe(
      tap(() => this.loadUnreadCount()),
    );
  }
}
