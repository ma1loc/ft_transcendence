import { effect, inject, Injectable, signal } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { environment } from "../../../environments/environment";
import { AccountService } from "./account.service";
import { NotificationService } from "./notification.service";
import { ToastService, toastTypes } from "./toast.service";

@Injectable({ providedIn: "root" })
export class SignalrService {
  private accountService = inject(AccountService);
  private notificationService = inject(NotificationService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);
  private hubUrl = environment.hubUrl;
  private hubConnection?: HubConnection;

  // The state of the live connection
  connectionState = signal<"connected" | "reconnecting" | "disconnected">("disconnected");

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

    // Lost: SignalR tries again by itself
    this.hubConnection.onreconnecting(() => {
      this.connectionState.set("reconnecting");
      this.showToast("realtime.connectionLost", toastTypes.Warning);
    });

    // Back after a loss
    this.hubConnection.onreconnected(() => {
      this.connectionState.set("connected");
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
  }

  private showToast(key: string, type: toastTypes) {
    const text = this.transloco.translate(key);
    this.toastService.exposeToastEvent(text, type);
  }
}
