# 10 — Readiness, JSON status, and backup freshness

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Recovery](09-backups-and-recovery.md) · Next: [Application integration](11-application-integration.md)

## Presentation message

“I connected dependency readiness and backup completion metadata to health endpoints so Docker and people can inspect different operational concerns.”

Early SQL/Redis health integration appears in `3a1e8b2e`. `a8dae1de` adds backup freshness and the JSON report; `2f32925f` documents the final backend behavior and removes the earlier standalone health test script. Its commit title mentions a status page, but the current frontend page is still planned.

## The endpoints are intentionally different

| Endpoint | Checks | Result |
| --- | --- | --- |
| `/health` | `readiness` tags: SQL Server and Redis | Plain text; healthy `200`, dependency failure `503` |
| `/health/status` | `readiness` plus `status`: SQL Server, Redis, backups | JSON; healthy `200`, degraded/unhealthy `503` |
| `/status` | Planned Angular interface | No implemented route in reviewed source |

There is no separate `/health/live` endpoint. API and Nginx Compose probes use `/health`. Missing or old backup metadata changes `/health/status` without making the normal readiness probe fail.

## How each check works

`Program.cs` registers `AddDbContextCheck<StoreContext>("sqlserver")`, a framework check of database connectivity. [RedisHealthCheck.cs](../../backend/API/RedisHealthCheck.cs) pings Redis and returns healthy or unhealthy. [BackupFreshnessHealthCheck.cs](../../backend/API/HealthChecks/BackupFreshnessHealthCheck.cs) reads the timestamp file and compares it with injected `TimeProvider` time.

The backup options default to `/run/backup-status/last-success` and 26 hours. Startup validation requires a positive maximum age and a nonempty path. The two-hour allowance beyond a daily schedule accommodates an ordinary timing gap; it is not an alert-delivery system.

| Backup state | Meaning | Health result |
| --- | --- | --- |
| `recent` | Timestamp age is nonnegative and within the maximum | Healthy |
| `missing` | File/directory absent | Degraded |
| `stale` | Too old | Degraded |
| `invalid` | Cannot parse timestamp | Degraded |
| `future_timestamp` | Recorded time is ahead of current time | Degraded |
| `unreadable` | I/O or permissions error | Degraded |

The overall report takes the most severe check status. An unhealthy dependency outweighs a degraded backup result.

## What the JSON means

[HealthStatusExtensions.cs](../../backend/API/Extensions/HealthStatusExtensions.cs) selects checks, disables response caching, maps statuses to HTTP codes, and writes:

```json
{
  "status": "degraded",
  "checkedAt": "2026-12-05T10:00:00Z",
  "services": {
    "sqlserver": "healthy",
    "redis": "healthy",
    "backups": "degraded",
    "api": "healthy"
  },
  "backups": {
    "lastSuccessfulAt": null,
    "maxAgeHours": 26,
    "state": "missing"
  }
}
```

This is an illustrative payload, not an observed response from this review. `api: healthy` means the API handled the request; it does not certify that checkout, login, mail, external providers, uploads, or all endpoints work. The response omits connection strings and exception details.

The report's `503` can contain useful valid JSON. A future frontend status page should handle it without redirecting to a generic server-error screen. A failed/no response should produce unknown/unavailable state rather than retaining a previous healthy result as current.

## What remains planned

[The existing health guide](../health-checks-and-status.md) specifies a public `/status` page with initial fetch, manual refresh, component status, backup time, unavailable handling, translations, theme support, and footer link. [Angular routes](../../client/src/app/app.routes.ts) do not currently implement it. Do not demonstrate an SPA fallback response as proof that a status page exists.

The system also has no alert-delivery or historical monitoring service in this implementation. These endpoints report current checks when requested.

## Demonstration

On a prepared development stack:

```bash
curl --cacert secrets/certs/dev.crt https://localhost:8443/health
curl --cacert secrets/certs/dev.crt https://localhost:8443/health/status
```

Use a controlled manual backup to observe a new marker only when that mutation is part of the demo. This documentation review did not call live health endpoints or start services.

File references: [Backend catalog](14-files-backend.md), [Infrastructure catalog](13-files-infrastructure.md), [removed health-test entry](17-files-history.md).
