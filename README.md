# ft_transcendence — marketplace

A marketplace built with Angular and one ASP.NET Core backend, using Entity
Framework Core, SQL Server, Redis, Docker Compose, and nginx.

The backend is a single layered application, not a microservices architecture.
API, Core, and Infrastructure are projects within the same application. SQL
Server, Redis, nginx, the frontend asset builder, and the migration job run in
separate containers to support that application.

The repository currently provides the deployment foundation, an Angular shell,
an empty EF migration baseline, a dependency health endpoint, and an empty
product controller. Marketplace entities, product endpoints, authentication,
and business screens remain planned.

## Start on a school machine

Requirements: Docker with Compose access, Make, Bash, jq, OpenSSL, and flock. Startup requires no
sudo, mkcert installation, system trust-store changes, or host Node installation.

From the repository root:

```sh
make up
docker compose ps -a
curl --fail --cacert secrets/certs/dev.crt https://localhost:8443/health
```

`make up` copies `.env.development.example` to `.env` if missing, checks the Infisical login,
syncs infrastructure secrets from Infisical, and builds/starts the stack.
The Bash script reads the stored values into the root `secrets/` directory.
Missing or invalid remote entries stop startup. On a new machine it prompts
for browser sign-in. Existing `.env` values are preserved. Template defaults are HTTP `8081`
and HTTPS `8443`;
use your configured ports if you changed `.env`.

Open `https://localhost:8443` for the Angular shell. The HTTPS certificate and
private key are fetched from Infisical `/TLS-certificate`.
Accept the local certificate in the browser when prompted. The curl example
explicitly trusts the generated certificate without modifying system trust.
To fetch the stored certificates without starting
the stack, run:

```sh
make secrets
```

The API listens inside Compose on port `8080`; it is reached from the host
through nginx. SQL Server and Redis also remain internal. The `client` asset
builder and `ef-update` migration job should finish with `Exited (0)`.

## Make commands

| Command | Purpose |
| --- | --- |
| `make` / `make up` | Create missing `.env` and secrets, then build/start the stack. |
| `make env` | Copy `.env.development.example` to `.env` only when missing. |
| `make dev` / `make prod` | Replace `.env` with the matching template, fetch secrets, build and start the stack. `development` / `production` are equivalent commands. |
| `make secrets` | Sign in and fetch infrastructure secrets into the local `secrets/` directory. |
| `make infisical-login` | Sign in or renew the Infisical session using a Compose container. |
| `make backup` | Back up the configured database and remove expired backups. |
| `make backup-logs` | Show output from the backup container. |
| `make restore` | Restore the newest backup for the configured database. |
| `make disaster-backup` | Create a portable archive with a fresh database backup, configuration, and secrets. |
| `make disaster-restore` | Rebuild and restore from the newest portable archive. |
| `make ps` | Show all Compose containers, including stopped services. |
| `make down` / `make clean` | Stop and remove containers; preserve data volumes and secrets. |
| `make fclean` | Remove containers, data volumes, and local images; preserve secrets. |
| `make prune` | Delete all containers, unused images, removable networks, build cache, and unused named/anonymous volumes across the current Docker daemon, including other projects. |
| `make re` | Reset local data and start again with the existing secrets. |

See [the script guide](scripts/README.md) for each script's purpose and caller.

`make fclean` and `make re` delete local database and Redis data.
They preserve the external `mssql-backups` volume.
The external `souqcraft-infisical-auth` volume also survives cleanup; fetched
Google settings are recreated after `fclean`.

`make prune` also deletes `.env` and the external backup and Infisical login volumes.
It removes running containers first, so their volumes and images become unused.
Docker's built-in networks remain. Other repository files, local `secrets/`,
and remote Infisical secrets remain. After pruning, use `make infisical-login`
before starting the app again.

## Infrastructure secrets through Infisical

`make secrets` and `make up` read the existing `souqCraft` project, `dev`
environment. Passwords come from `/passwords` (`DB_SA_PASSWORD`, `ADMIN_PASSWORD`),
TLS files from `/TLS-certificate` (`dev.crt`, `dev.key`), and Data Protection
files from `/dataprotection-certificate` (`certificate.pem`, `private.pem`).
Override the folder identifiers with `INFISICAL_PASSWORDS_PATH`,
`INFISICAL_TLS_PATH`, and `INFISICAL_DP_PATH` in `.env`. The current login only
needs read access. The Bash fetcher never creates or updates Infisical entries
and never generates replacement passwords or certificates.

Runtime files remain in ignored `secrets/` for the existing Compose mounts.
The API receives passwords and Data Protection files, nginx receives HTTPS
files, and database jobs receive only the database password. The entire set is
fetched and certificate pairs validated before local runtime files are updated.
Missing/empty entries and connection/access failures stop startup and preserve
existing files. See the [infrastructure secret guide](docs/INFISICAL_INFRASTRUCTURE_SECRETS.md).

## Google OAuth through Infisical

Google OAuth settings live in the `souqCraft` Infisical project, Development
environment (`dev`), under `/google-auth`. Create these three separate entries:

```text
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
FRONTEND_AUTH_CALLBACK_URL
```

Use a development OAuth client and the plain callback value
`https://localhost:8443/account/auth-callback`. Replace any exposed Google client
secret in Google's console and update its Infisical entry.

For Google OAuth, the shared `.env` contains only the Infisical project ID, domain,
environment slug, and folder path. Defaults point to the existing `souqCraft` project on
US Cloud; these identifiers are safe to commit. Update them when using a different
project or environment. Do not put Google values, Infisical tokens, or account
passwords in `.env` or Docker build arguments.

Run `make` from an interactive terminal. The `infisical-login` Compose service
checks the saved session and prompts for browser sign-in when needed. Select the
organization containing `souqCraft`, then paste the browser token into the CLI
prompt if the browser cannot reach the container. No host Infisical CLI is needed.
To choose another account or renew access explicitly, run `make infisical-login`.

Compose starts the `google-secrets` job, which fetches only the three named values
using the pinned Infisical CLI image. It writes them to a Docker volume, publishes
the complete set together, and exits. The API waits for that job to succeed and
reads the files from `/run/secrets/google/current`. Only the API mounts this volume
read-only; Google values are absent from its container environment and image.
Missing, empty, or inaccessible settings stop startup without printing values.
`Program.cs` calls `AddGoogleOAuthSecrets`; the file loading and configuration-key
mapping live in `API/Extensions/GoogleOAuthConfigurationExtensions.cs`.

Infisical login credentials use a separate external volume named
`souqcraft-infisical-auth`. Only CLI login and fetch services mount it.
`make clean` and `make fclean` preserve the login. The volume contains sensitive credentials;
anyone with Docker administrator access can access it. Deleting the host
`secrets/` folder does not remove the Infisical copies or login. `fclean` removes
the runtime Google volume; the next `make` recreates it.

For direct Compose use, first prepare the existing local files with `make secrets`,
create the external volumes (`souqcraft-infisical-auth` and `mssql-backups`), and
run `docker compose run --rm --no-deps infisical-login`. Then run
`docker compose up -d --build`. After changing values in Infisical, run `make`
again so the fetch job runs, then `docker compose restart api` if the API was
already running. The API reads Google settings when its process starts.

## Stripe test setup

Follow the [Stripe test setup guide](docs/services/STRIPE_TEST_SETUP.md) for
private API credentials, public HTTPS webhook setup, the frontend publishable
key, and the payment/refund/reconciliation test checklist. Stripe credentials
are fetched from Infisical `/stripe` into a separate Docker volume mounted
read-only by the API. Set `STRIPE_ENABLED=true` in `.env` after provisioning
`Stripe__SecretKey`, `Stripe__WebhookSecret`, and `Stripe__PublishableKey` in the
configured environment. Set it to `false` to start without Stripe. The API returns
only the publishable key to Angular at runtime. The fetch job reuses the existing
Infisical login and accepts Stripe test keys.

## Daily database backup

See the [DevOps database backup guide](docs/DEVOPS_DATABASE_BACKUPS.md) for the
file-by-file explanation, configuration, cleanup behavior, and test results.

Start the application and its backup container:

```sh
make up
```

Configure these settings in `.env` (defaults are in `.env.example`):

```dotenv
DB_SERVER=mssql,1433
DB_NAME=Ecommerce
DB_USER=sa
DB_SA_PASSWORD_FILE=/run/secrets/db_sa_password
BACKUP_SCHEDULE="0 4 * * *"
BACKUP_RETENTION_DAYS=7
```

`0 4 * * *` means **4 AM every day, Africa/Casablanca time**. Retention is
the number of days to keep backups. The password is read from the secret file
configured by `DB_SA_PASSWORD_FILE`. Run `make up` after changing these values.

The `backup` service uses the `backup` target in `sqlServer/Dockerfile`.
Its entrypoint passes the settings to cron, then keeps cron running with
`cron -f`. No host cron job is needed.
The container uses its own timezone data; a host with older timezone data may
show a different time.

Run a backup now or view the logs:

```sh
make backup
make backup-logs
```

The shell script uses the configured connection, password secret, and database
name to run `BACKUP DATABASE`. SQL Server writes the backup
into the volume shared by both containers. The script contains no Docker
commands; those are in the Makefile.

`COPY_ONLY` keeps the normal backup base unchanged. `CHECKSUM` adds integrity
checks. `sqlcmd -b` and `set -e` stop the script on failure.

After a successful backup, the script deletes that database's backup files
older than `BACKUP_RETENTION_DAYS`. If the backup fails, it keeps the old
backups. The computer, SQL Server, and backup container must be running at 4 AM.

Backups are stored in the external Docker volume `mssql-backups`, mounted at
`/var/opt/mssql/backup`. Container replacement and project cleanup preserve it,
including `docker compose down -v`. To deliberately delete backups, remove
containers using the volume, then run `docker volume rm mssql-backups`.
`docker volume prune -a` can also delete it when unused. Both volumes share the
same host, so host/disk failure can still lose both.

## Restore a database backup

Run `make up` first so SQL Server is running and the backup image includes the
restore script. Then run:

```sh
make restore
```

**This replaces the database configured by `DB_NAME`, losing changes made after
that backup.** The script automatically selects the newest `${DB_NAME}_*.bak`
by the timestamp in its filename. No restore filename is needed in `.env`.
Database and backup names accept only letters, numbers, `_`, `-`, and `.`.
The command checks that a backup exists before stopping the API and backup
scheduler, then checks the backup with
`RESTORE VERIFYONLY`, restores it, and restarts both services after success.
If it fails, they stay stopped so you can inspect the error and retry.
If no backup exists, services are left as they are. Run `make backup` before
trying again. Manual backups use a temporary container, so the scheduler can
be stopped; SQL Server must be running.

This restores SQL data from this stack's full backups using their original file
paths. Redis data and secrets are not restored.

## Disaster recovery

Normal backups live on the Docker host. To prepare for losing that host or its
disk, run:

```sh
make disaster-backup
```

This creates `disaster-backup/disaster_<timestamp>.tar.gz`, containing a fresh
SQL backup, `.env`, `secrets/`, and `source-commit.txt`. **Copy the archive to
another computer or external drive.** Keeping it on this disk does not protect
against losing the disk. The archive contains passwords and private keys;
keep it private. The folder is ignored by Git and Docker builds.

To use another folder, set it in `.env`:

```dotenv
DISASTER_BACKUP_DIR="/path/to/backups"
```

Both `make disaster-backup` and `make disaster-restore` read this setting.
The Make targets call the disaster scripts, which handle Docker commands,
archives, and temporary-folder cleanup.
You can override it for one command:

```sh
make disaster-backup DISASTER_BACKUP_DIR="/path/to/backups"
make disaster-restore DISASTER_BACKUP_DIR="/path/to/backups"
```

Paths can be absolute or relative to the project root and can contain spaces.
The backup command creates the folder if needed. Without a setting, it uses
`disaster-backup/`. The destination must be
writable and available on this computer, such as a mounted external drive.
Restore uses the newest disaster archive in that folder.
If `.env` was lost, pass `DISASTER_BACKUP_DIR` on the command line so recovery
can find the archive before restoring `.env`.

On a replacement computer with Git, Docker Compose, Bash, and Make installed:

1. Clone this repository and check out the commit recorded in the archive's
   `source-commit.txt`. Commit your recovery scripts before relying on this
   procedure, so that checkout includes them.
2. Put the saved archive in `disaster-backup/` or your chosen backup folder.
3. Run `make disaster-restore` (with `DISASTER_BACKUP_DIR` if changed), then `make ps`.

The command restores configuration and secrets, starts SQL Server, imports the
archived database backup, then builds and starts the complete stack. Internet
access is needed for images and dependencies that are not cached. The archive
does not include application source, Docker images, or Redis data; Redis starts
empty on a new host. There is no automatic transfer to another machine.

**Disaster restore replaces the configured database and local configuration.**
Test it on a disposable machine or isolated stack, keeping your original host
and backups intact. In Swagger, confirm a known product from the saved backup
exists after recovery. Data created after that backup will be absent.

## Repository layout

```text
ft_transcendence/
├── backend/
│   ├── API/                 # HTTP application and shared multi-stage Dockerfile
│   │   └── Controllers/     # Empty ProductsController; no product actions yet
│   ├── Core/                # Domain entities and interfaces (not implemented yet)
│   ├── Infrastructure/      # EF context, connection configuration, and migrations
│   ├── Ecommerce.slnx
│   └── .dockerignore
├── client/                  # Angular shell and production asset builder
├── nginx/                   # HTTPS gateway and static frontend serving
├── sqlServer/               # SQL Server image and secret-reading entrypoint
├── docs/                    # Modules, course, workflows, and service documentation
├── test/                    # Separate weather-forecast sample, outside the backend solution
├── .github/workflows/       # Build validation and Discord PR notifications
├── docker-compose.yml
├── Makefile
└── .env.example
```

## Application architecture

API controllers allow 60 requests per minute per client IP. Excess requests
receive HTTP `429`; `/health` remains outside the limit. See
[rate limiting](docs/services/RATE_LIMITING.md) for configuration and testing.

```text
Browser / API client
        │ HTTPS
        ▼
      nginx ── serves Angular assets
        │ /api/* and /health
        ▼
   ASP.NET Core API
        ├── Core: domain code and interfaces
        └── Infrastructure: EF Core and external integrations
                ├── SQL Server
                └── Redis
```

The project dependency direction is `API → Infrastructure → Core`, with API
also referencing Core. Core remains independent of application projects.
Marketplace features will live inside this backend: products/listings, users,
orders, payments, files, and notifications.

## Backend projects

### API

`backend/API/Program.cs` registers controllers, SQL Server, Redis, health checks,
and OpenAPI. `AddControllers()` registers controller services, and
`MapControllers()` maps actions declared in controller classes.
`Controllers/ProductsController.cs` exists but currently declares no actions.

`GET /health` checks SQL Server and Redis and retains its plain-text response.
`GET /health/status` adds backup freshness and returns a minimal JSON summary:

```json
{
  "status": "healthy",
  "checkedAt": "2026-11-30T12:00:00Z",
  "services": {
    "api": "healthy",
    "sqlserver": "healthy",
    "redis": "healthy",
    "backups": "healthy"
  },
  "backups": {
    "lastSuccessfulAt": "2026-11-30T04:00:00Z",
    "maxAgeHours": 26,
    "state": "recent"
  }
}
```

The status endpoint returns HTTP 200 when healthy and HTTP 503 when degraded
or unhealthy. It disables response caching and omits exceptions, connection
strings, and internal diagnostic details. Nginx proxies both health endpoints
without rate limiting. If the API or gateway is
unreachable, consumers must display an unavailable or unknown state rather than
reuse a previous healthy result. Open `/health/status` directly to view the JSON
status report; there is no frontend status page or separate liveness endpoint.
It does not enumerate Docker containers or verify external providers.

The `api` field means the process handled this request; it remains healthy even
when a dependency fails. If no response arrives, clients must mark API availability
as unknown or unavailable themselves.

The backup job atomically records a UTC timestamp only after SQL Server reports
successful backup completion. It writes to a dedicated `backup-status` volume;
the API mounts this volume read-only and cannot access the `.bak` files. A missing,
invalid, unreadable, future-dated, or stale marker degrades `/health/status` to
HTTP 503. Before the first backup after upgrading, the state is `missing` and
`lastSuccessfulAt` is null. The default threshold is 26 hours for the daily
schedule; adjust `BACKUP_STATUS_MAX_AGE_HOURS` if the schedule changes.
`/health` continues to check only SQL Server and Redis, so an overdue backup does
not mark the API container unhealthy. A recent marker confirms recorded backup
completion, not that a backup can be restored; restoration needs a separate test.

`backend/API/API.http` contains the current health request. Its URL assumes the
template HTTPS port; the curl command above supplies explicit certificate trust.

### Core

`backend/Core/` is reserved for marketplace entities, domain rules, and
interfaces. The template `Class1.cs` has been removed. No domain model exists yet.

### Infrastructure

- `AppDbContext.cs`: the currently empty EF context.
- `DatabaseConnection.cs`: shared secret-file connection construction.
- `AppDbContextFactory.cs`: design-time context creation for EF tooling.
- `Migrations/`: versioned EF changes; `InitialCreate` currently creates no tables.

## No product API to test yet — course sections 01 and 02

Health checks verify infrastructure availability; they do not demonstrate
marketplace operations. `ProductsController` has its controller and route
attributes, but no HTTP actions. There is no product entity or product DbSet,
and the initial migration creates no tables. `/api/products` has no mapped
action and will return `404` once the API is running.
The generated weather-forecast request has been removed from `API.http` because
this application does not expose that endpoint.

Next coursework, following [COURSE.md](docs/COURSE.md):

1. **Section 01 — Introduction:** confirm setup and obtain the relevant course
   source snapshot.
2. **Section 02 — API Basics:** implement the first product entity, EF mapping,
   DbSet, migration, and actions in `ProductsController` using the existing
   Compose SQL Server.
3. Add sample data and document/test `GET /api/products` and
   `GET /api/products/{id}` once they are implemented.

These steps remain future work. Controller support and the API/EF/Docker
configuration are present; verify container startup before testing endpoints.

## Docker build targets and migration workflow

Both backend images use `backend/API/Dockerfile` with `./backend` as context:

| Target | Purpose | Compose service |
| --- | --- | --- |
| `build` | Restore and build the API and referenced projects in Release. | Shared intermediate stage |
| `efupdate` | Reuse the build, install pinned `dotnet-ef`, and retain SDK/source. | `ef-update` |
| `publish` | Publish the built application. | Intermediate stage |
| `runtime` | Run published API files with the ASP.NET runtime and curl. | `api` |

There is no separate `backend/ef-update/` directory. Compose selects
`target: efupdate` for the migration job and `target: runtime` for the API.
The job runs EF using Infrastructure as the migration project and API as the
startup project. It reads the password from its mounted secret rather than
passing the password as a command-line argument.

```text
SQL Server healthy ──> ef-update completes ──┐
SQL Server healthy ─────────────────────────┼──> API starts ──> nginx starts
Redis healthy ──────────────────────────────┘                   ▲
Angular asset build completes ──────────────────────────────────┘
```

To create a migration from the repository root with an installed matching EF CLI:

```sh
make secrets
DB_SA_PASSWORD_FILE="$PWD/secrets/db_sa_password" \
  dotnet ef migrations add <MigrationName> \
  --project backend/Infrastructure/Infrastructure.csproj \
  --startup-project backend/API/API.csproj \
  --output-dir Migrations
```

Migration creation needs the configured context, not a host-exposed SQL Server.
Database updates run inside Compose, where `mssql` resolves to SQL Server:

```sh
docker compose up -d --wait mssql
docker compose run --rm ef-update
```

Rebuild the migration image after adding migrations, or use `make up` to rebuild
and apply them through the startup sequence. Inspect failures with:

```sh
docker compose logs -f ef-update
docker compose logs -f api
```

## Configuration and secrets

`.env.example` documents non-secret configuration; Make creates the ignored
`.env` copy before Compose starts. `.env` provides database settings, the API
environment/internal port, and the public HTTP/HTTPS ports.

The fetched database password is stored in `secrets/db_sa_password`. Compose
mounts it at `/run/secrets/db_sa_password` only into SQL Server, the migration
job, and API. TLS files are mounted read-only into nginx.

The owner admin password is fetched from Infisical `ADMIN_PASSWORD` into
`secrets/admin_password`. It must already exist in Infisical `/passwords`.
Compose mounts it into the API at
`/run/secrets/admin_password`, configured by `ADMIN_PASSWORD_FILE`.
The password stays out of `.env` and Git; `secrets/` is already ignored.

Set `ADMIN_EMAIL` in `.env` to the owner's email address (the template uses
`owner@example.com`). On startup, after creating the roles, the API creates an
owner account with `EmailConfirmed` set to true and the `User` and `Admin` roles
if no active Admin exists. Deleted accounts do not count as active Admins.
Missing email or a missing, unreadable, or empty password file stops
startup with a clear error. Once an active Admin exists, seeding does nothing; changing
the email or secret does not change that account's credentials.

Log in with the email from `.env` and the password from
`secrets/admin_password`. `GET /api/account/user-info` returns the `Admin` role,
and the account can access the protected `/api/admin/users` endpoint. The Angular
admin page is not implemented yet. `make down` followed by `make up` keeps the same
password. `make fclean` also preserves credentials, including the Stripe keys;
the next `make up` reuses them. Delete or rotate secrets explicitly when needed.

The current generator sets newly created password files and TLS private keys
to mode `644`, which makes them readable by every local user. It reuses existing
files without changing their permissions. Restricting this access while keeping
the necessary container users able to read the files remains setup work.

The runtime accepts `ConnectionStrings__Default`, or constructs the connection
from `DB_SERVER`, `DB_NAME`, `DB_USER`, and `DB_SA_PASSWORD_FILE`. EF tooling
accepts `DESIGN_TIME_CONNECTION`, then `ConnectionStrings__Default`, then the
same secret-file settings. Missing/empty secret files produce an explicit error;
there is no hardcoded fallback password. Connection strings are constructed with
the SQL client builder so special password characters are handled correctly.

Keep `.env`, `secrets/`, passwords, tokens, and private keys out of Git. Named
volumes preserve SQL Server data (`mssql-data`), Redis data (`redis-data`), and
the built Angular assets (`angular-assets`).

### SQL Server password-file permission errors

If startup reports `dependency mssql failed to start`, inspect the health check
and container logs:

```sh
docker inspect --format '{{json .State.Health}}' mssql
docker compose logs --tail=100 mssql
```

`cat: /run/secrets/db_sa_password: Permission denied` means the container user
cannot read the mounted password file. File-backed Compose secrets retain the
host file's permissions. A file owned by your host user with mode `600` is not
readable by the current SQL Server user (`10001`) or API user (`1654`).

On a Linux host with `setfacl` available, the file owner can grant those users
read access without sudo:

```sh
setfacl -m u:10001:r,u:1654:r secrets/db_sa_password
docker compose up -d --build
```

This grants access to those users without changing the password. It does not
remove any existing permissions for other users. The current `make secrets`
also repairs managed file permissions to `444`, with local directories restricted
to `700`; direct file mounts remain readable by the container users.

## Build and verification

```sh
dotnet build backend/Ecommerce.slnx --configuration Release
docker compose config --quiet
docker compose build api ef-update
```

The workflow in `.github/workflows/build.yml` restores/builds the backend
and installs/builds the Angular production application for PRs targeting `main`
and pushes to `main`. `.github/workflows/discord-pr.yml` provides PR and review
notifications using the repository's `DISCORD_WEBHOOK_URL` secret.

## Remaining work and team documents

Product/listing CRUD, users/authentication, orders/payments, file management,
2FA, notifications, and status UI remain planned.
The build-validation workflow is present; deployment automation is not included.

- [Modules and responsibilities](docs/Modules.md)
- [A/E backend split and completion workflow](docs/ROLE_A_E_WORKFLOW.md)
- [Role E workflow](docs/ROLE_E_WORKFLOW.md)
- [Team plan](docs/TEAM_PLAN.md)
- [Course sections](docs/COURSE.md)
- [DevOps/backend handoff report](docs/DEVOPS_BACKEND_REPORT.md)
- [OpenAPI and Swagger UI team guide](docs/services/OPENAPI_SWAGGER.md)
- [Service explanations](docs/services/)

Update this README when endpoints, configuration, Docker targets, migration
steps, or architecture change. Describe only implemented behavior as complete.
