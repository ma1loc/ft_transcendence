import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class BusyService {
  // true while at least one request runs
  loading = signal(false);
  busyRequestCount = 0;

  busy() {
    this.busyRequestCount++;
    this.loading.set(true);
  }

  idle() {
    this.busyRequestCount--;
    if (this.busyRequestCount <= 0) {
      this.busyRequestCount = 0;
      this.loading.set(false);
    }
  }
}