import { effect, inject, Injectable, signal } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { Subject } from "rxjs";
import { environment } from "../../../environments/environment";
import { AccountService } from "./account.service";
import { LogoutService } from "./logout.service";
import { NotificationService } from "./notification.service";
import { ToastService, toastTypes } from "./toast.service";
import { ProductEvent } from "../../shared/models/product";
import { SellerEvent } from "../../shared/models/seller";
import { OrderEvent } from "../../shared/models/order";

@Injectable({ providedIn: "root" })
export class SignalrService {
  private accountService = inject(AccountService);
  private notificationService = inject(NotificationService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);
  private logoutService = inject(LogoutService);
  private hubUrl = environment.hubUrl;
  private hubConnection?: HubConnection;

  // The state of the live connection
  connectionState = signal<"connected" | "reconnecting" | "disconnected">("disconnected");

  // The connection is back after a loss. The events sent while it was lost
  // never came: pages load their data again
  private reconnectedSubject = new Subject<void>();
  reconnected = this.reconnectedSubject.asObservable();

  // A product was created, changed or deleted. Pages subscribe to them
  private productCreatedSubject = new Subject<ProductEvent>();
  productCreated = this.productCreatedSubject.asObservable();
  private productUpdatedSubject = new Subject<ProductEvent>();
  productUpdated = this.productUpdatedSubject.asObservable();
  private productDeletedSubject = new Subject<ProductEvent>();
  productDeleted = this.productDeletedSubject.asObservable();

  // A seller changed (only for a tab on their page) or was deleted (for everyone)
  private sellerUpdatedSubject = new Subject<SellerEvent>();
  sellerUpdated = this.sellerUpdatedSubject.asObservable();
  private sellerDeletedSubject = new Subject<SellerEvent>();
  sellerDeleted = this.sellerDeletedSubject.asObservable();

  // One of your orders changed: paid, shipped, cancelled...
  private orderUpdatedSubject = new Subject<OrderEvent>();
  orderUpdated = this.orderUpdatedSubject.asObservable();

  // The ids of the users who are online now. Empty for a visitor
  onlineUserIds = signal<string[]>([]);

  constructor() {
    // Runs each time the user changes: app start, log in, log out
    effect(() => {
      if (this.accountService.currentUser()) {
        this.createHubConnection();
      } else {
        this.stopHubConnection();
      }
    });
  }

  // Opens the live connection to the API (login only: the hub needs the cookie)
  createHubConnection() {
    // Already open: keep it
    if (this.hubConnection) return;

    this.hubConnection = new HubConnectionBuilder()
      .withUrl(this.hubUrl, { withCredentials: true })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.None)
      .build();

    // A new notification for this user: the bell's number goes up
    this.hubConnection.on("ReceivedNotification", () => {
      this.notificationService.unreadCount.update((count) => count + 1);
    });

    // Sent once on each connect: every user who is online now
    this.hubConnection.on("OnlineUsers", (ids: string[]) => {
      this.onlineUserIds.set(ids);
    });

    // Another user comes online: add their id
    this.hubConnection.on("UserIsOnline", (id: string) => {
      this.onlineUserIds.update((ids) => {
        if (ids.includes(id)) {
          return ids;
        }
        return [...ids, id];
      });
    });

    // Another user goes offline: remove their id
    this.hubConnection.on("UserIsOffline", (id: string) => {
      this.onlineUserIds.update((ids) => ids.filter((onlineId) => onlineId !== id));
    });

    // Product events, for everyone on the site
    this.hubConnection.on("ProductCreated", (event: ProductEvent) => {
      this.productCreatedSubject.next(event);
    });
    this.hubConnection.on("ProductUpdated", (event: ProductEvent) => {
      this.productUpdatedSubject.next(event);
    });
    this.hubConnection.on("ProductDeleted", (event: ProductEvent) => {
      this.productDeletedSubject.next(event);
    });

    // Seller events
    this.hubConnection.on("SellerUpdated", (event: SellerEvent) => {
      this.sellerUpdatedSubject.next(event);
    });
    this.hubConnection.on("SellerDeleted", (event: SellerEvent) => {
      this.sellerDeletedSubject.next(event);
    });

    // Order events, only for the buyer
    this.hubConnection.on("OrderUpdated", (event: OrderEvent) => {
      this.orderUpdatedSubject.next(event);
    });

    // An admin deleted this user: log out at once
    this.hubConnection.on("ForceLogout", () => {
      this.logoutService.logout();
    });

    // Lost: SignalR tries again by itself
    this.hubConnection.onreconnecting(() => {
      this.connectionState.set("reconnecting");
      this.showToast("realtime.connectionLost", toastTypes.Warning);
    });

    // Back after a loss. The notifications sent while it was lost never
    // came: the bell loads its number again
    this.hubConnection.onreconnected(() => {
      this.connectionState.set("connected");
      this.notificationService.loadUnreadCount();
      this.reconnectedSubject.next();
      this.showToast("realtime.connectionBack", toastTypes.Success);
    });

    // Stopped (log out), or SignalR stopped trying
    this.hubConnection.onclose(() => {
      this.connectionState.set("disconnected");
    });

    this.hubConnection
      .start()
      .then(() => this.connectionState.set("connected"))
      .catch(() => this.connectionState.set("disconnected"));
  }

  // Closes the live connection (log out)
  stopHubConnection() {
    if (!this.hubConnection) return;

    this.hubConnection
      .stop()
      .catch(() => {});
    this.hubConnection = undefined;
    this.onlineUserIds.set([]);
  }

  // The hub sends this seller's events to this tab (the group "seller-" + id)
  joinSellerPage(sellerId: string) {
    this.hubConnection
      ?.invoke("JoinSellerPage", sellerId)
      .catch(() =>
        this.showToast("realtime.sellerGroupFailed", toastTypes.Error),
      );
  }

  // The hub stops sending this seller's events to this tab
  leaveSellerPage(sellerId: string) {
    this.hubConnection
      ?.invoke("LeaveSellerPage", sellerId)
      .catch(() =>
        this.showToast("realtime.sellerGroupFailed", toastTypes.Error),
      );
  }

  private showToast(key: string, type: toastTypes) {
    const text = this.transloco.translate(key);
    this.toastService.exposeToastEvent(text, type);
  }
}
