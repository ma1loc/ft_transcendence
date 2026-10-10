# ft_transcendence — marketplace

A marketplace built with Angular and one ASP.NET Core backend, using Entity
Framework Core, SQL Server, Redis, Docker Compose, and nginx.

The backend is a layered application: API, Core, and Infrastructure are projects
within the same application. SQL Server, Redis, nginx, the frontend asset builder,
and the migration job run in separate containers to support that application.

The repository currently provides the deployment foundation, an Angular shell,
an empty EF migration baseline, and a dependency health endpoint. Marketplace
entities, product endpoints, authentication, and business screens remain planned.

## Start on a school machine

Requirements: Docker with Compose access, Make, and OpenSSL. Startup requires no
sudo, mkcert installation, system trust-store changes, or host Node installation.

From the repository root:

```sh
make up
docker compose ps -a
curl --fail --cacert secrets/certs/dev.crt https://localhost:8443/health
```

`make up` copies `.env.example` to `.env` if `.env` is missing, generates missing
secrets/certificates, and builds/starts the stack. It preserves existing `.env`
values and existing secrets. Template defaults are HTTP `8081` and HTTPS `8443`;
use your configured ports if you changed `.env`.

Open `https://localhost:8443` for the Angular shell. OpenSSL generates a
self-signed development certificate for `localhost`, `127.0.0.1`, and `::1`.
Accept the local certificate in the browser when prompted. The curl example
explicitly trusts the generated certificate without modifying system trust.
Existing certificates are reused; replace them explicitly with:

```sh
./gen-secrets.sh --regenerate-certs
```

The API listens inside Compose on port `8080`; it is reached from the host
through nginx. SQL Server and Redis also remain internal. The `client` asset
builder and `ef-update` migration job should finish with `Exited (0)`.

## Make commands

| Command | Purpose |
| --- | --- |
| `make` / `make up` | Create missing `.env` and secrets, then build/start the stack. |
| `make env` | Copy `.env.example` to `.env` only when missing. |
| `make secrets` | Prepare `.env`, then generate missing secrets/certificates. |
| `make down` / `make clean` | Stop and remove containers; preserve data volumes and secrets. |
| `make fclean` | Remove containers, data volumes, local images, and generated secrets. |
| `make re` | Fully reset local data/secrets and start again. |

`make fclean` and `make re` delete local database and Redis data.

## Repository layout

```text
ft_transcendence/
├── backend/
│   ├── API/                 # HTTP application and shared multi-stage Dockerfile
│   ├── Core/                # Domain entities and interfaces (not implemented yet)
│   ├── Infrastructure/      # EF context, connection configuration, and migrations
│   ├── Ecommerce.slnx
│   └── .dockerignore
├── client/                  # Angular shell and production asset builder
├── nginx/                   # HTTPS gateway and static frontend serving
├── sqlServer/               # SQL Server image and secret-reading entrypoint
├── docs/                    # Modules, course, workflows, and service documentation
├── .github/workflows/       # Backend/frontend build validation
├── docker-compose.yml
├── Makefile
├── gen-secrets.sh
└── .env.example
```

## Application architecture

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

`backend/API/Program.cs` registers SQL Server, Redis, health checks, and OpenAPI.
`RedisHealthCheck.cs` verifies Redis connectivity. The only currently mapped
application endpoint is `GET /health`; `/openapi/v1.json` is also mapped when the
API runs in Development. nginx currently proxies `/api/` and `/health`.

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
marketplace operations. There is currently no product controller, product entity,
or `/api/products` endpoint. A request to that route currently returns `404`.
The generated weather-forecast request has been removed from `API.http` because
this application does not expose that endpoint.

Next coursework, following [COURSE.md](docs/COURSE.md):

1. **Section 01 — Introduction:** confirm setup and obtain the relevant course
   source snapshot.
2. **Section 02 — API Basics:** implement the first product entity, EF mapping,
   DbSet, migration, and controller using the existing Compose SQL Server.
3. Add sample data and document/test `GET /api/products` and
   `GET /api/products/{id}` once they are implemented.

These steps remain future work. The API/EF/Docker foundation is ready for them.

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

The generated database password is stored in `secrets/db_sa_password`. Compose
mounts it at `/run/secrets/db_sa_password` only into SQL Server, the migration
job, and API. TLS files are mounted read-only into nginx.

The runtime accepts `ConnectionStrings__Default`, or constructs the connection
from `DB_SERVER`, `DB_NAME`, `DB_USER`, and `DB_SA_PASSWORD_FILE`. EF tooling
accepts `DESIGN_TIME_CONNECTION`, then `ConnectionStrings__Default`, then the
same secret-file settings. Missing/empty secret files produce an explicit error;
there is no hardcoded fallback password. Connection strings are constructed with
the SQL client builder so special password characters are handled correctly.

Keep `.env`, `secrets/`, passwords, tokens, and private keys out of Git. Named
volumes preserve SQL Server data (`mssql-data`), Redis data (`redis-data`), and
the built Angular assets (`angular-assets`).

## Build and verification

```sh
dotnet build backend/Ecommerce.slnx --configuration Release
docker compose config --quiet
docker compose build api ef-update
```

The single workflow in `.github/workflows/build.yml` restores/builds the backend
and installs/builds the Angular production application for PRs targeting `main`
and pushes to `main`.

## Remaining work and team documents

Product/listing CRUD, users/authentication, orders/payments, file management,
2FA, notifications, status UI, and backup/restore procedures remain planned.
The build-validation workflow is present; deployment automation is not included.

- [Modules and responsibilities](docs/Modules.md)
- [A/E backend split and completion workflow](docs/ROLE_A_E_WORKFLOW.md)
- [Role E workflow](docs/ROLE_E_WORKFLOW.md)
- [Team plan](docs/TEAM_PLAN.md)
- [Course sections](docs/COURSE.md)
- [DevOps/backend handoff report](docs/DEVOPS_BACKEND_REPORT.md)
- [Service explanations](docs/services/)

Update this README when endpoints, configuration, Docker targets, migration
steps, or architecture change. Describe only implemented behavior as complete.
