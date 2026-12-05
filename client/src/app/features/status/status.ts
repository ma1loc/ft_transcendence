import { DatePipe } from "@angular/common";
import { HttpClient, HttpContext, HttpErrorResponse } from "@angular/common/http";
import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { finalize } from "rxjs";
import { SKIP_ERROR_HANDLING } from "../../core/interceptors/error-interceptor";
import { Button } from "../../shared/components/button/button";
import { Icon } from "../../shared/components/icon/icon";
import { HealthStatusResponse, ServiceHealthState } from "../../shared/models/health-status";

const VALID_STATES = new Set<string>(["healthy", "degraded", "unhealthy"]);
const SERVICE_ORDER = ["api", "sqlserver", "redis", "backups"];
const KNOWN_SERVICES = new Set(SERVICE_ORDER);
const KNOWN_BACKUP_STATES = new Set([
  "recent",
  "stale",
  "missing",
  "invalid",
  "future_timestamp",
  "unreadable",
]);

@Component({
  selector: "app-status",
  imports: [DatePipe, TranslocoPipe, Button, Icon],
  templateUrl: "./status.html",
  styleUrl: "./status.css",
})
export class Status implements OnInit {
  private http = inject(HttpClient);
  private localErrors = { context: new HttpContext().set(SKIP_ERROR_HANDLING, true) };

  loading = signal(false);
  data = signal<HealthStatusResponse | null>(null);
  unavailable = signal(false);

  services = computed(() => {
    const map = this.data()?.services;
    if (!map) {
      return [];
    }

    return Object.entries(map)
      .sort(([a], [b]) => {
        const idxA = SERVICE_ORDER.indexOf(a);
        const idxB = SERVICE_ORDER.indexOf(b);
        if (idxA === -1 && idxB === -1) return a.localeCompare(b);
        if (idxA === -1) return 1;
        if (idxB === -1) return -1;
        return idxA - idxB;
      })
      .map(([key, state]) => ({
        key,
        state,
        labelKey: KNOWN_SERVICES.has(key) ? `systemStatus.services.${key}` : null,
      }));
  });

  ngOnInit() {
    this.loadStatus();
  }

  loadStatus() {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.http
      .get<HealthStatusResponse>("/health/status", this.localErrors)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          if (this.isValidPayload(response)) {
            this.data.set(response);
            this.unavailable.set(false);
          } else {
            this.data.set(null);
            this.unavailable.set(true);
          }
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 503 && this.isValidPayload(error.error)) {
            this.data.set(error.error);
            this.unavailable.set(false);
          } else {
            this.data.set(null);
            this.unavailable.set(true);
          }
        },
      });
  }

  stateIcon(state: ServiceHealthState): string {
    switch (state) {
      case "healthy":
        return "check_circle";
      case "degraded":
        return "warning";
      case "unhealthy":
        return "error";
    }
  }

  stateLabelKey(state: ServiceHealthState): string {
    return `systemStatus.states.${state}`;
  }

  backupStateKey(state: string): string | null {
    return KNOWN_BACKUP_STATES.has(state) ? `systemStatus.backupStates.${state}` : null;
  }

  private isValidPayload(value: unknown): value is HealthStatusResponse {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    if (typeof candidate["status"] !== "string" || !VALID_STATES.has(candidate["status"])) {
      return false;
    }

    if (typeof candidate["checkedAt"] !== "string") {
      return false;
    }

    const services = candidate["services"];
    if (!services || typeof services !== "object" || Array.isArray(services)) {
      return false;
    }

    return Object.values(services as Record<string, unknown>).every(
      (entry) => typeof entry === "string" && VALID_STATES.has(entry),
    );
  }
}
