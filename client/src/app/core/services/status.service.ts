import { HttpClient, HttpContext, HttpErrorResponse } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { catchError, map, Observable, of } from "rxjs";
import { HealthStatusResponse } from "../../shared/models/health-status";
import { SKIP_ERROR_HANDLING } from "../interceptors/error-interceptor";

const VALID_STATES = new Set<string>(["healthy", "degraded", "unhealthy"]);

@Injectable({ providedIn: "root" })
export class StatusService {
  private http = inject(HttpClient);
  private localErrors = { context: new HttpContext().set(SKIP_ERROR_HANDLING, true) };

  getStatus(): Observable<HealthStatusResponse | null> {
    return this.http.get<HealthStatusResponse>("/health/status", this.localErrors).pipe(
      map((response) => (this.isValidPayload(response) ? response : null)),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 503 && this.isValidPayload(error.error)) {
          return of(error.error);
        }

        return of(null);
      }),
    );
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
