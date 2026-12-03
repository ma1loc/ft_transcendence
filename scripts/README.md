# Project scripts and application secret handling

Every script below is used by Make, Docker, or GitHub Actions. The former
`gen-secrets.sh` wrapper was removed; `make secrets` calls the infrastructure
fetcher directly. The obsolete local Stripe configuration helper and Python
provisioning scripts have also been removed.

## How secrets reach the app

Infisical is the storage location. Bash scripts read existing values and prepare
local runtime files; the application reads those files through Docker mounts.
Normal startup does not generate replacement secret values or write them back
to Infisical.

```mermaid
flowchart LR
    I[Infisical] --> C[Infrastructure Bash fetcher]
    I --> G[Google fetch job]
    I --> S[Stripe fetch job]
    C --> L[Project root secrets directory]
    L --> A[API and database services]
    L --> N[nginx TLS files]
    G --> V[Google runtime volume]
    S --> W[Stripe runtime volume]
    V --> API[API configuration at startup]
    W --> API
```

`make secrets` creates `.env` from the template if needed, prepares the required
external Docker volumes, checks the saved Infisical login, and runs the core
fetcher. `make up` completes those steps before building/starting the stack.
Compose also runs the Google and Stripe jobs and waits for their success before
starting the API. `make secrets` alone does not run those two fetch jobs.

The default project is `souqCraft`, environment `dev`. Folder names and entry
names are case-sensitive:

Use `make dev` locally or `make prod` on the Azure VM to configure and start
the whole stack:

| Command | `INFISICAL_ENVIRONMENT` | `API_ENVIRONMENT` |
| --- | --- | --- |
| `make dev` / `make development` | `dev` | `Development` |
| `make prod` / `make production` | `prod` | `Production` |

These commands replace `.env` with `.env.development.example` or
`.env.production.example` respectively, including any existing custom settings.
Update the appropriate template's non-secret settings before running them.
The production template uses ports
80/443; development uses 8081/8443. Both use `/TLS-certificate` in their
respective Infisical environments.
After copying, they run the existing `make up` flow to fetch secrets, build
the images, and start the stack in the background.
Volumes are preserved. Use one environment command at a time.
Exported shell variables or Compose `--env-file` options can override `.env`.
Port and folder settings remain machine-specific: normally use HTTP/HTTPS
`8081`/`8443` locally and `80`/`443` on Azure. Provision the configured folders
in both Infisical environments before fetching secrets.

Both explicit templates contain configuration only; keep secret values in Infisical.

Keep dev and prod databases and Data Protection key rings separate. Selecting
another environment does not isolate or replace Docker volumes. In particular,
a fetched SQL password must match the existing database password, and the Data
Protection certificate must still decrypt the existing key ring. Do not switch
an existing installation between unrelated secret sets without planning that
transition.

| Infisical location | Runtime location | Use in the app |
| --- | --- | --- |
| `/passwords`: `DB_SA_PASSWORD` | Root `secrets/db_sa_password`; mounted as `/run/secrets/db_sa_password` | SQL Server startup, API/database connections, migrations, backups, and restores |
| `/passwords`: `ADMIN_PASSWORD` | Root `secrets/admin_password`; mounted as `/run/secrets/admin_password` | Creates the initial admin only when no active admin exists; does not reset an existing account |
| `/TLS-certificate`: `dev.crt`, `dev.key` | Root `secrets/certs/`; mounted at `/etc/nginx/certs` | nginx uses the certificate and private key for HTTPS |
| `/dataprotection-certificate`: `certificate.pem`, `private.pem` | Root `secrets/dataprotection/`; mounted as `/run/secrets/dp_certificate` and `/run/secrets/dp_private_key` | API encrypts saved Data Protection keys using the certificate and decrypts them using the private key |
| `/google-auth`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FRONTEND_AUTH_CALLBACK_URL` | `google-oauth-secrets` Docker volume; API reads `/run/secrets/google/current/` | Google authentication and the frontend sign-in callback URL |
| `/stripe`: `Stripe__SecretKey`, `Stripe__WebhookSecret`, `Stripe__PublishableKey` | `stripe-secrets` Docker volume; API reads `/run/secrets/stripe/current/` | Stripe API requests, webhook verification, and browser payment configuration |

Google settings map to `Authentication:Google:ClientId`,
`Authentication:Google:ClientSecret`, and `Frontend:AuthCallbackUrl` in .NET.
Stripe settings map to `Stripe:SecretKey`, `Stripe:WebhookSecret`, and `Stripe:PublishableKey`.
The API loads these at process startup. Stripe is optional: when
`STRIPE_ENABLED=false`, its job publishes empty settings and payments remain
unavailable. Angular reads the public `pk_test_...` key from `GET /api/payments/config`.

`.env` holds identifiers, paths, and non-secret application settings rather
than the secret values. The saved Infisical login lives in the external
`souqcraft-infisical-auth` Docker volume. Only CLI services mount that volume;
the application services do not receive the login credentials.

The core fetcher stages the entire set, rejects empty passwords/settings, and
validates both certificate/private-key pairs with OpenSSL before publishing
runtime files. A fetch or validation failure leaves existing runtime files
unchanged. Directories use mode `700`, staging files are private, and published
files use `444` for the non-root container consumers. The Google and Stripe
volumes are mounted read-only by the API. Local `secrets/` is ignored by Git
and excluded from Docker build contexts.

The Data Protection XML key ring remains in the `api-dataprotection` Docker
volume. It is separate from the certificate/private key fetched from Infisical.
Preserve both to retain access to existing protected data. Fetching new stored
passwords does not change existing SQL Server or admin-account passwords.
Already running services may require restart/recreation or reload to use
updated runtime files.

## Service status and backup freshness

`GET /health` remains the dependency readiness probe for SQL Server and Redis.
`GET /health/status` also reports API reachability, the check time, and backup
freshness. Backup completion metadata is written atomically after successful
SQLCMD execution to the `backup-status` volume; the API mounts only that metadata
volume read-only, not the backup volume. The default freshness window is 26 hours
(`BACKUP_STATUS_MAX_AGE_HOURS`) for the daily schedule. A missing or invalid marker
means no successful backup can be confirmed; a stale, future-dated, or unreadable
marker also degrades the public status response. These conditions do not change
the `/health` readiness result. Existing backups have no marker until the first
successful backup with the updated script. Recording completion does not replace
a restore test.

Run `bash scripts/test-health-status.sh` to exercise status HTTP codes, dependency
failures, backup freshness, metadata publication, privacy, and readiness isolation
using temporary files and fake dependencies. It requires .NET 10 and Python 3;
it never connects to a real database or modifies Docker resources. CI runs it
after the backend build.

## What `secrets/.sync.lock` does

This is an empty coordination file, not a secret. The infrastructure fetcher
uses it to prevent two fetcher processes from updating the local runtime files
at the same time:

```bash
exec 9>"$output_dir/.sync.lock"
flock 9
```

The first line opens the file as file descriptor `9`. The second asks the
operating system for an exclusive lock on that open file. If another core
fetcher holds it, the new process waits until the lock is released before
fetching or publishing files. This lock coordinates only the core fetcher;
Google and Stripe jobs use their separate runtime volumes.

The operating system releases the lock when the processes holding that open
file close it or exit, including after an error. The empty file remains on disk
and is reused on the next run. Its existence does not mean a process is still
running or that a stale lock needs clearing.

Leave the file in place. Deleting it while a fetcher runs could let another
process create a different file with the same name and bypass the original
lock. It holds no passwords or tokens, is not read by the app, and does not
need an Infisical entry. It is ignored by Git with the rest of `secrets/`.

## Secrets and startup

| Script | What it does | Called by |
| --- | --- | --- |
| [infisical-core-secrets.sh](infisical-core-secrets.sh) | Reads database/admin passwords, TLS files, and Data Protection files from their Infisical folders into the project root's `secrets/`. Fetches the whole set and validates both certificate/key pairs before publishing local files. | `make secrets`, also required by `make up` |
| [infisical-google.sh](infisical-google.sh) | In login mode, checks or renews the saved Infisical session. In fetch mode, retrieves the three Google OAuth settings into a runtime Docker volume. | Compose `infisical-login` and `google-secrets` services |
| [infisical-stripe.sh](infisical-stripe.sh) | Fetches the Stripe test API key and webhook signing secret into a separate runtime volume when enabled. When disabled, publishes empty settings so payments stay unavailable. | Compose `stripe-secrets` service |
| [../sqlServer/init.sh](../sqlServer/init.sh) | Reads the mounted database password into SQL Server's required environment variable and starts SQL Server. | SQL Server image entrypoint |
| [../client/asset-entrypoint.sh](../client/asset-entrypoint.sh) | Copies the built Angular files into the shared volume served by nginx. | Client asset image entrypoint |
| [../nginx/docker-entrypoint.sh](../nginx/docker-entrypoint.sh) | Checks that the TLS files exist, inserts the configured HTTPS port into the nginx template, and starts nginx. | nginx image entrypoint |

Infisical serves as storage. Normal runtime scripts read remote values; they do
not create or update Infisical entries. Missing or invalid infrastructure
values stop preparation and preserve existing runtime files.

## Backups and recovery

| Script | What it does | Called by |
| --- | --- | --- |
| [backup-entrypoint.sh](backup-entrypoint.sh) | Writes the backup schedule and required non-secret settings to cron, then runs cron in the foreground. | Backup image entrypoint |
| [backup.sh](backup.sh) | Creates a SQL Server `.bak` with a checksum and deletes backups older than `BACKUP_RETENTION_DAYS`. | Cron, `make backup`, and disaster backup |
| [restore.sh](restore.sh) | Verifies a backup and restores it over the configured database. Uses the newest backup unless a filename is supplied. | `make restore` and disaster restore |
| [disaster-backup.sh](disaster-backup.sh) | Creates a fresh SQL backup and packages it with `.env`, local secrets, and the source commit ID into a private portable archive. | `make disaster-backup` |
| [disaster-restore.sh](disaster-restore.sh) | Checks the archive/source version, restores its configuration and database, and starts the stack. Its final `make up` also requires Infisical access. | `make disaster-restore` |

The disaster archive includes credentials and private keys. It does not include
the separate Data Protection XML key-ring volume.

## Tests and CI

| Script | What it does | Called by |
| --- | --- | --- |
| [prepare-ci-secrets.sh](prepare-ci-secrets.sh) | Creates disposable passwords and certificates for isolated Compose build checks. Requires `CI=true` and refuses to overwrite an existing `secrets/` directory. | Build-validation workflow and core fetcher tests |
| [test-infisical-core-secrets.sh](test-infisical-core-secrets.sh) | Uses a fake Docker/Infisical command and disposable certificates to check folder mapping, restoration/reuse, permissions, certificate validation, and failure handling. | Build-validation workflow; can also run locally with Bash |
| [test-infisical-stripe.sh](test-infisical-stripe.sh) | Uses a fake Infisical CLI to check Stripe enabled/disabled modes, test-key validation, file permissions, error redaction, and preservation of previous files after failure. | Build-validation workflow; can also run locally with Bash |

Tests never read real secrets. The CI fixture generator is separate from normal
startup and does not contact Infisical.
