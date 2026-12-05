import { DatePipe } from "@angular/common";
import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { finalize } from "rxjs";
import { StatusService } from "../../core/services/status.service";
import { Button } from "../../shared/components/button/button";
import { Icon } from "../../shared/components/icon/icon";
import { HealthStatusResponse, ServiceHealthState } from "../../shared/models/health-status";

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
  private statusService = inject(StatusService);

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
    this.statusService
      .getStatus()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((status) => {
        this.data.set(status);
        this.unavailable.set(status === null);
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
}
