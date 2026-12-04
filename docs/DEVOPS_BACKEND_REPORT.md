# DevOps and Marketplace Backend Work Report

## Role

**Project Manager / DevOps / Backend features**

This document summarizes the backend infrastructure work completed for the
marketplace backend and DevOps responsibilities. It is intended for the team review
and for explaining what is ready to use, why it was designed this way, and what
still needs to be implemented by the team.

## Objective

The first goal was to make the backend start reliably before adding business
features. The foundation needed to provide:

- Independently buildable backend projects.
- Docker images for the API and database migration workflow.
- SQL Server and Redis containers.
- Persistent storage for local development.
- Database migrations that run before the API starts.
- Healthchecks for infrastructure and the API.
- Environment-based configuration and Docker secrets.
- Documentation that can be followed by every team member.

The repository did not yet contain domain entities or business services, so the
work focused on infrastructure for one layered marketplace backend.

## Work Completed

### 1. Backend project structure

The backend now has three separate .NET projects:

```text
backend/
├── API/
├── Core/
├── Infrastructure/
└── Ecommerce.slnx
```

#### API

[`API service details`](services/API_SERVICE.md)

`backend/API` is the executable ASP.NET Core application. It is responsible for:

- Starting the HTTP server.
- Reading runtime configuration.
- Registering dependencies.
- Registering SQL Server and Redis.
- Exposing the API health endpoint.
- Later hosting controllers and application services.

#### Core

`backend/Core` is reserved for domain code:

- Entities.
- Value objects.
- Domain rules.
- Interfaces that should not depend on infrastructure technology.

It is currently a placeholder because the domain model has not been created yet.
Keeping it separate prevents business logic from becoming tied directly to
SQL Server or ASP.NET.

#### Infrastructure

`backend/Infrastructure` owns technical integrations, currently:

- Entity Framework Core SQL Server support.
- `AppDbContext`.
- EF Core migrations.
- Design-time database context creation.

The intended dependency direction is:

```text
API ───────────> Infrastructure ───────────> Core
  └────────────────────────────────────────> Core
```

Core should remain independent. Infrastructure should not contain HTTP
controllers, and API should not contain database mapping details.

### 2. API Docker image

See the [API service document](services/API_SERVICE.md) for its runtime role,
health behavior, communication, and current/remaining responsibilities.

`backend/API/Dockerfile` uses a multi-stage build:

```text
.NET SDK image
    ├── restore dependencies
    ├── publish API
    └── discard build-only files

.NET ASP.NET runtime image
    ├── install curl for healthchecks
    ├── copy published API
    └── run API.dll
```

Why this was done:

- The SDK is needed only while building.
- The runtime image is smaller than an SDK image.
- Build artifacts do not need to be shipped to production.
- `curl` gives Docker a reliable way to test `/health`.

The API listens internally on port `8080`.

### 3. Database migration image

See the [EF Update service document](services/EF_UPDATE_SERVICE.md) for the
complete migration job flow and why it is separate from the API container.

The `efupdate` target in `backend/API/Dockerfile` creates the Entity Framework
migration image. Compose selects this target for `ef-update` and `runtime` for
the API; there is no separate migration Dockerfile or directory.

It reuses the shared restored/built backend stage and installs `dotnet-ef`.
The container itself does not serve requests. Its only responsibility is to run
pending database migrations.

This separation is important because schema changes should not be hidden inside
normal API startup. Migration failures can be diagnosed independently from API
failures.

### 4. SQL Server container

See the [SQL Server service document](services/MSSQL_SERVICE.md) for database
responsibility, persistence, secrets, and readiness behavior.

`sqlServer/Dockerfile` builds from the Microsoft SQL Server image and installs
`init.sh` as the entrypoint.

`sqlServer/init.sh` reads the SA password from:

```text
/run/secrets/db_sa_password
```

It then exports the value expected by SQL Server and starts the database process.
The password is not hardcoded in the Dockerfile or Compose file.

The Compose service passes the mounted secret path through `DB_SA_PASSWORD_FILE`,
which is the variable read by `init.sh`. It also passes
`MSSQL_SA_PASSWORD_FILE` for compatibility with SQL Server image conventions.

### 5. Redis container

See the [Redis service document](services/REDIS_SERVICE.md) for its supported
uses, API communication, health behavior, and decision about whether it is
required.

Redis is configured in `docker-compose.yml` using the official Alpine image.
Append-only persistence is enabled so local Redis data can survive a container
restart.

Redis is intended for infrastructure concerns such as:

- Caching.
- Rate limiting.
- Temporary state.
- Distributed coordination when explicitly needed.

It must not become a shortcut for one service directly modifying another
service's private database state.

### 6. Docker Compose orchestration

`docker-compose.yml` currently defines six services:

| Service | Responsibility | Lifetime |
| --- | --- | --- |
| `mssql` | SQL Server database | Long-running |
| `redis` | Redis infrastructure | Long-running |
| `ef-update` | Apply EF migrations | One-shot |
| `api` | ASP.NET Core HTTP API | Long-running |
| `client` | Build and publish Angular static assets | One-shot |
| `nginx` | Static files, HTTPS, and API reverse proxy | Long-running |

Detailed service documents:

- [API service](services/API_SERVICE.md)
- [SQL Server service](services/MSSQL_SERVICE.md)
- [Redis service](services/REDIS_SERVICE.md)
- [EF Update service](services/EF_UPDATE_SERVICE.md)
- [Angular client service](services/CLIENT_NGINX_SERVICE.md)
- [Nginx gateway service](services/NGINX_SERVICE.md)

All services join the internal `backend` network. They use Docker DNS names:

```text
mssql:1433
redis:6379
```

They do not use `localhost` for service-to-service communication.

The API is internal on port `8080`. The nginx gateway is the public entrypoint;
`.env.example` selects host HTTP `8081` and HTTPS `8443`. If those host ports are occupied, set `HTTP_PORT` and
`HTTPS_PORT` in the local ignored `.env` file. SQL Server, Redis, API, and the
Angular asset publisher remain internal to the Compose network.

### 7. Startup ordering and readiness

The startup dependency chain is:

```text
SQL Server becomes healthy
             +
Redis becomes healthy
             ↓
EF migration job completes successfully
             ↓
API starts
```

This is configured using Compose `depends_on` health conditions.

The reason is that container startup and application readiness are different
things. A SQL Server container can be running while SQL Server is still
initializing. The healthcheck verifies that it can actually accept a query
before migrations begin.

### 8. Healthchecks

#### SQL Server

The SQL Server healthcheck uses `sqlcmd` to execute:

```sql
SELECT 1
```

It reads the password from the mounted Docker secret.

#### Redis

The Redis healthcheck runs:

```text
redis-cli ping
```

#### API

The API exposes:

```text
GET /health
```

The endpoint checks:

- SQL Server using EF Core's database health check.
- Redis using `RedisHealthCheck`, which sends a Redis ping.

The API Docker healthcheck calls the endpoint with `curl`.

This means a running API process is not automatically considered healthy. Its
critical dependencies must also be available.

### 9. EF Core database setup

`Infrastructure/AppDbContext` is the EF Core database context. It is currently
empty because no domain entities exist yet.

`Infrastructure/AppDbContextFactory` exists for EF CLI commands. It allows
migration generation using an explicit connection string or `DB_SA_PASSWORD_FILE`.
It shares secret-file connection construction with the runtime and has no
hardcoded password fallback.

The checked-in migration is:

```text
backend/Infrastructure/Migrations/20260922115341_InitialCreate.cs
```

It is intentionally empty because there are no entities yet. It is a valid
baseline and proves that the EF migration workflow is connected correctly.

Once an entity is added, the team can generate a real migration with:

```sh
DB_SA_PASSWORD_FILE="$PWD/secrets/db_sa_password" \
  dotnet ef migrations add Add<EntityName> \
  --project backend/Infrastructure/Infrastructure.csproj \
  --startup-project backend/API/API.csproj \
  --output-dir Migrations
```

### 10. Configuration and secrets

`.env.example` documents non-secret configuration such as:

- `API_PORT`.
- `API_ENVIRONMENT`.
- `DB_SERVER`.
- `DB_NAME`.
- `DB_USER`.
- `REDIS_CONNECTION`.

The local `.env` file is ignored by Git.

`scripts/infisical-core-secrets.sh` fetches the runtime file:

```text
secrets/db_sa_password
```

Infrastructure credentials are fetched with Bash through `make secrets` from
Infisical `/passwords`, `/TLS-certificate`, and `/dataprotection-certificate`.
Missing entries stop startup; the script does not create or update secrets.
Certificates in `secrets/certs/` are validated
as a matching pair and nginx mounts them read-only. Automatic sync does not
rotate certificates; see [infrastructure secrets](INFISICAL_INFRASTRUCTURE_SECRETS.md).
Accept the certificate in the browser or use curl with `--cacert secrets/certs/dev.crt`.

Compose mounts this file only into the services that need it. This keeps
passwords out of source code and out of the Compose YAML.

### 11. Makefile workflow

The Makefile provides a consistent developer workflow:

```sh
make up       # create missing .env, generate secrets, start/rebuild containers
make down     # stop containers
make fclean   # remove containers, volumes, images, and local secrets
make re       # clean everything and start again
```

This reduces the chance that different team members use incompatible startup
commands.

### 12. Documentation

The root `README.md` was expanded to document:

- Repository folders.
- Backend project responsibilities.
- Docker services.
- Healthchecks.
- Migration workflow.
- Configuration and secrets.
- Current limitations.
- Single layered marketplace backend architecture.

This report explains the work from the role and team handoff perspective.

## Validation Performed

The following records describe earlier foundation validation. For this change,
backend builds, both API Docker targets, and startup/certificate checks are
verified separately; earlier full-stack results are not new test claims.

Earlier checks:

```sh
dotnet build backend/Ecommerce.slnx --configuration Release
docker compose --env-file .env.example config --quiet
docker compose --env-file .env.example build api ef-update client nginx
docker compose up -d --build --wait
git diff --check
```

The backend solution built successfully. Compose configuration validation
passed. The API, migration, Angular asset, and nginx gateway images built
successfully. The full stack was verified with HTTP redirect, HTTPS SPA serving,
and the proxied API health endpoint. The final Git diff had no whitespace
errors.

## Basic Team Verification

Run this checklist from the repository root after cloning the branch. It tests
the infrastructure structure without requiring business endpoints to exist.

### 1. Prepare local configuration

```sh
make secrets
```

`make secrets` creates `.env` if missing, checks the Infisical login, and fetches
the SQL Server/admin passwords and certificate pairs into `secrets/`.
The values must already be stored in Infisical. If ports `80` or
`443` are occupied, set different values in the ignored `.env`, for example:

```env
HTTP_PORT=8081
HTTPS_PORT=8443
```

### 2. Validate and build

```sh
docker compose config --quiet
docker compose build api ef-update client nginx
```

No output from the first command means the Compose file is valid. A successful
build proves that the API, migration image, Angular build, and nginx image can
all be created.

### 3. Start and inspect services

```sh
docker compose up -d --build --wait
docker compose ps -a
```

Expected state:

```text
api       healthy
nginx     healthy
mssql     healthy
redis     healthy
client    exited (0)
ef-update exited (0)
```

`ef-update` is expected to exit because it is a one-shot migration job.

The Angular `client` service is also expected to exit successfully:

```text
client   Exited (0)
nginx    Up ... (healthy)
```

`client` only builds and publishes Angular assets to the shared
`angular-assets` volume. `nginx` is the long-running public frontend gateway.
An exit code other than `0` means the Angular build or asset publishing failed.

### 4. Verify the migration exit code

Use `-aq`, not only `-q`, because the migration container is stopped after it
finishes:

```sh
docker inspect "$(docker compose ps -aq ef-update)" \
  --format '{{.State.ExitCode}}'
```

Expected result:

```text
0
```

An exit code of `0` means the database migration command completed
successfully.

### 5. Verify SQL Server and Redis

```sh
docker exec mssql sh -c \
'/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa \
-P "$(cat /run/secrets/db_sa_password)" -C -Q "SELECT 1"'

docker exec redis redis-cli ping
```

Expected results include a SQL result containing `1` and:

```text
PONG
```

### 6. Verify the API through nginx

Use the configured HTTPS port from `.env`:

```sh
curl --fail --silent --show-error --cacert secrets/certs/dev.crt \
  "https://localhost:${HTTPS_PORT:-8443}/health"
```

Expected:

```text
Healthy
```

This verifies the complete path:

```text
nginx -> api:8080 -> SQL Server and Redis
```

Verify the Angular page is served:

```sh
curl --fail --silent --show-error --cacert secrets/certs/dev.crt \
  "https://localhost:${HTTPS_PORT:-8443}/"
```

The response should contain the Angular `<!doctype html>` document.

Verify HTTP redirects to HTTPS:

```sh
curl --silent --show-error --cacert secrets/certs/dev.crt --output /dev/null \
  --write-out 'status=%{http_code} redirect=%{redirect_url}\n' \
  "http://localhost:${HTTP_PORT:-80}/"
```

Expected status is `301`, with a redirect to the configured HTTPS port.

### 7. Verify unhealthy behavior and recovery

Stop Redis:

```sh
docker compose stop redis
curl --silent --show-error --cacert secrets/certs/dev.crt --output /tmp/health-response \
  --write-out 'HTTP status: %{http_code}\n' \
  "https://localhost:${HTTPS_PORT:-8443}/health"
cat /tmp/health-response
```

Expected:

```text
HTTP status: 503
Unhealthy
```

Restore Redis and verify recovery:

```sh
docker compose up -d --wait redis
curl --fail --silent --show-error --cacert secrets/certs/dev.crt \
  "https://localhost:${HTTPS_PORT:-8443}/health"
```

Expected:

```text
Healthy
```

This proves that health status reflects the availability of critical
dependencies instead of only checking whether the API process is running.

## What Is Not Implemented Yet

This work establishes the marketplace platform. The following remain team work:

- Domain entities and business rules.
- Real API endpoints.
- Authentication and 2FA.
- File upload service or file ownership decision.
- Angular business screens and production client workflows.
- Production certificate management beyond the self-signed development setup.
- Status page aggregating all service health.
- Backups, restore verification, and disaster recovery procedure.
- Automated tests beyond the current backend/frontend build validation.
- Production observability and centralized logs.

Implement these features inside the existing API/Core/Infrastructure backend
with agreed contracts and database ownership.

## Recommended Next Steps

1. Follow course sections 01–02 and define the first marketplace product entity.
2. Add the first real Core entities and `DbSet` mappings.
3. Generate a migration containing actual tables.
4. Add the first business endpoint to the API.
5. Continue the A/E split in [ROLE_A_E_WORKFLOW.md](ROLE_A_E_WORKFLOW.md).
6. Add meaningful tests to the existing build-validation workflow as features arrive.
7. Add backups and restore documentation before production deployment.

## Handoff Summary

The backend can now be started by the team with:

```sh
make up
curl --fail --cacert secrets/certs/dev.crt https://localhost:8443/health
```

The infrastructure is ready for domain development. The next changes should
extend Core and Infrastructure with real business models, then expose those
models through documented marketplace API endpoints. Keep this report and the root README
updated whenever the architecture or operational workflow changes.
