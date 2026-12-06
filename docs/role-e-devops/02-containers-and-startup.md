# 02 — Containers, startup ordering, and persistent state

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Architecture](01-role-and-architecture.md) · Next: [Commands](03-environments-and-commands.md)

## Presentation message

“I contributed Docker images and Compose orchestration so the team can build and start the same application through a defined sequence.”

Early evidence includes `7d913d55`, `3a1e8b2e`, and `9e14acb3`. Later commits extend the setup for backups, uploaded images, persistent keys, secret jobs, and Stripe.

## What each image does

| Source | Stages and behavior | Reason |
| --- | --- | --- |
| [API Dockerfile](../../backend/API/Dockerfile) | SDK `build`; `efupdate` with EF CLI; `publish`; ASP.NET `runtime` | Share the application build while keeping compilation tooling out of the runtime image |
| [Client Dockerfile](../../client/Dockerfile) | Node 22 build with `npm ci`; Alpine assets image | Compile Angular once and publish static files |
| [Asset entrypoint](../../client/asset-entrypoint.sh) | Copies `/assets/.` to the shared web-root volume and exits | Nginx can serve compiled output without running Node |
| [Nginx Dockerfile](../../nginx/Dockerfile) | Packages the gateway template and entrypoint | Version gateway behavior alongside the application |
| [SQL Server Dockerfile](../../sqlServer/Dockerfile) | Shared SQL base; `server` and cron-enabled `backup` targets | Reuse SQL tooling while separating the database process from scheduled jobs |

The API runtime uses `$APP_UID`, prepares writable upload/key directories, and installs `curl` for its health probe. Its SDK/tooling container is a different image target. The SQL server entrypoint reads its password file and executes SQL Server as the configured `mssql` user.

## Service inventory

The current Compose file has 12 service definitions. Some are optional tools or one-shot jobs; this is not a claim that 12 application servers run continuously.

| Service | Type | Purpose |
| --- | --- | --- |
| `infisical-login` | One-shot/interactive | Ensure a saved Infisical login exists |
| `infisical-core` | Tool profile | CLI used by the host core-secret fetcher |
| `google-secrets` | One-shot | Fetch Google settings into a runtime volume |
| `stripe-secrets` | One-shot | Publish Stripe test settings or disabled-mode files |
| `stripe-cli` | Optional listener profile | Forward development webhooks |
| `mssql` | Long running | Relational database |
| `backup` | Long running scheduler | Cron service invoking SQL backups |
| `redis` | Long running | AOF-backed Redis |
| `ef-update` | One-shot | Apply EF migrations |
| `api` | Long running | Serve application requests |
| `client` | One-shot | Publish Angular assets |
| `nginx` | Long running | HTTPS gateway and static file server |

## Startup dependencies

```mermaid
flowchart TD
    Make[make up] --> Env[Prepare environment and core secrets]
    Env --> Compose[Select startup profile and run Compose]
    Compose --> SQL[SQL Server healthy]
    SQL --> EF[EF migrations finish successfully]
    SQL --> Backup[Backup scheduler starts]
    Compose --> Redis[Redis healthy]
    Compose --> Google[Google fetch completes]
    Compose --> Stripe[Stripe fetch completes]
    EF --> API[API starts and becomes healthy]
    Redis --> API
    Google --> API
    Stripe --> API
    Compose --> Client[Client publishes assets and exits]
    API --> Nginx[Nginx starts]
    Client --> Nginx
```

`service_healthy` waits for a health check. `service_completed_successfully` waits for a preparation job to exit with code zero. An exited `client` or `ef-update` container can therefore be successful. Failed migrations block the API startup dependency.

These conditions coordinate initial startup. They do not continuously restart dependents when an upstream becomes unhealthy. `restart: unless-stopped` responds to process exit; a health-check failure alone is not an automatic repair mechanism.

## Volumes and their meaning

| Volume | Stored state | Survives container replacement? | Survives Compose `down -v`? |
| --- | --- | --- | --- |
| `mssql-data` | SQL database files | Yes | No |
| `mssql-backups` | `.bak` files | Yes | Yes, declared external |
| `redis-data` | Redis persistence | Yes | No |
| `angular-assets` | Compiled frontend | Yes; republished by client job | No; rebuildable |
| `api-dataprotection` | ASP.NET key ring | Yes | No |
| `image-uploads` | Uploaded image bytes | Yes | No |
| `backup-status` | Last successful SQL backup timestamp | Yes | No |
| `google-oauth-secrets`, `stripe-secrets` | Runtime integration files | Yes; fetched during startup | No; fetched again |
| `stripe-cli-config` | Development Stripe authorization | Yes | No |
| `infisical-auth` | Infisical CLI login | Yes | Yes; external name `souqcraft-infisical-auth` |

An external volume survives normal Compose volume removal, but remains deletable by a Docker administrator. Persistence is not an independent backup.

## Networks

`backend` connects database/cache/application-related services. `proxy` connects API and Nginx and supplies stable addresses for forwarding-header trust. `stripe-webhooks` connects the listener and gateway. Compose DNS resolves names such as `api`, `redis`, and `mssql`.

Nginx publishes host HTTP/HTTPS ports. `expose: 8080` documents an internal API port; it is not a firewall. Network membership and published ports determine connectivity.

## Show this in a defense

Read [docker-compose.yml](../../docker-compose.yml), locate `depends_on` for `api` and `nginx`, and compare the API Dockerfile's `efupdate` and `runtime` targets. Use `make ps` on an already running demonstration stack to distinguish successful jobs from long-running services.

Per-file explanations and commits: [Infrastructure catalog](13-files-infrastructure.md).
