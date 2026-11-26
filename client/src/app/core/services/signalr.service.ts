import { Injectable } from "@angular/core";
import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { environment } from "../../../environments/environment";

@Injectable({ providedIn: "root" })
export class SignalrService {
  private hubUrl = environment.hubUrl;
  private hubConnection?: HubConnection;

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
