import { computed, effect, inject, Injectable, signal } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { Subject, take } from "rxjs";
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

  // null for a visitor. A new user object with the same id (a saved profile)
  // gives the same value, so the effect below does not run again
  private userId = computed(() => this.accountService.currentUser()?.id ?? null);

  // false until the app knows the user (or knows it is a visitor): no connection before that
  private userKnown = signal(false);

  constructor() {
    // Visitors get the live product updates too.
    // Runs each time the user changes (app start, log in, log out): the hub
    // reads the cookie only when the connection opens, so it opens again
    effect(() => {
      // Read first, so the effect runs again when it turns true
      if (!this.userKnown()) {
        return;
      }
      const userId = this.userId();
      this.stopHubConnection()
        .then(() => {
          if (this.userId() === userId) {
            this.createHubConnection();
          }
        })
        .catch(() => {
          this.connectionState.set("disconnected");
          this.showToast("realtime.connectionFailed", toastTypes.Error);
        });
    });
  }

  // Called by InitService once the user is known: the first connection opens
  startAfterInit() {
    this.userKnown.set(true);
  }

  // Opens the live connection to the API. With the cookie of a user, or as a visitor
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
      if (this.accountService.currentUser()) {
        this.notificationService.loadUnreadCount();
      }
      this.reconnectedSubject.next();
      this.showToast("realtime.connectionBack", toastTypes.Success);
    });

    // Stopped (the user changed), or SignalR stopped trying
    this.hubConnection.onclose(() => {
      this.connectionState.set("disconnected");
    });

    this.hubConnection
      .start()
      .then(() => this.connectionState.set("connected"))
      .catch((error) => {
        console.log(error);
        this.connectionState.set("disconnected");
        this.showToast("realtime.connectionFailed", toastTypes.Error);
      });
  }

  // Closes the live connection. Done when the promise ends
  stopHubConnection(): Promise<void> {
    const connection = this.hubConnection;
    this.hubConnection = undefined;
    this.onlineUserIds.set([]);
    if (!connection) {
      return Promise.resolve();
    }

    return connection.stop();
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
    this.transloco
      .selectTranslate(key)
      .pipe(take(1))
      .subscribe((text) => this.toastService.exposeToastEvent(text, type));
  }
}
