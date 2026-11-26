import { effect, inject, Injectable } from "@angular/core";
import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { environment } from "../../../environments/environment";
import { AccountService } from "./account.service";

@Injectable({ providedIn: "root" })
export class SignalrService {
  private accountService = inject(AccountService);
  private hubUrl = environment.hubUrl;
  private hubConnection?: HubConnection;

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

    // A failed start (API down) is not an error of the page
    this.hubConnection
      .start()
      .catch(() => {});
  }

  // Closes the live connection (log out)
  stopHubConnection() {
    if (!this.hubConnection) return;

    this.hubConnection
      .stop()
      .catch(() => {});
    this.hubConnection = undefined;
  }
}
