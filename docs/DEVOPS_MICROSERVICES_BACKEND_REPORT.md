# DevOps and Microservices Backend Work Report

## Role

**Project Manager / DevOps / Microservices**

This document summarizes the backend infrastructure work completed for the
microservices and DevOps responsibilities. It is intended for the team review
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
work intentionally focused on infrastructure instead of creating artificial
microservices without clear responsibilities.

## Work Completed

### 1. Backend project structure

The backend now has three separate .NET projects:

```text
backend/
├── API/
├── Core/
├── Infrastructure/
├── ef-update/
└── Ecommerce.slnx
```

#### API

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

`backend/ef-update/Dockerfile` creates a separate image for Entity Framework
migration commands.

It installs `dotnet-ef`, restores the backend, and builds the startup project.
The container itself does not serve requests. Its only responsibility is to run
pending database migrations.

This separation is important because schema changes should not be hidden inside
normal API startup. Migration failures can be diagnosed independently from API
failures.

### 4. SQL Server container

`sqlServer/Dockerfile` builds from the Microsoft SQL Server image and installs
`init.sh` as the entrypoint.

`sqlServer/init.sh` reads the SA password from:

```text
/run/secrets/db_sa_password
```

It then exports the value expected by SQL Server and starts the database process.
The password is not hardcoded in the Dockerfile or Compose file.

### 5. Redis container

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

`docker-compose.yml` currently defines four services:

| Service | Responsibility | Lifetime |
| --- | --- | --- |
| `mssql` | SQL Server database | Long-running |
| `redis` | Redis infrastructure | Long-running |
| `ef-update` | Apply EF migrations | One-shot |
| `api` | ASP.NET Core HTTP API | Long-running |

All services join the internal `backend` network. They use Docker DNS names:

```text
mssql:1433
redis:6379
```

They do not use `localhost` for service-to-service communication.

The API is the only service currently published to the host:

```text
http://localhost:8080
```

SQL Server and Redis remain internal to the Compose network.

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
migration generation on a developer machine without requiring the runtime
Docker secret file.

The checked-in migration is:

```text
backend/Infrastructure/Migrations/20260922115341_InitialCreate.cs
```

It is intentionally empty because there are no entities yet. It is a valid
baseline and proves that the EF migration workflow is connected correctly.

Once an entity is added, the team can generate a real migration with:

```sh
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

`gen-secrets.sh` creates:

```text
secrets/db_sa_password
```

Compose mounts this file only into the services that need it. This keeps
passwords out of source code and out of the Compose YAML.

### 11. Makefile workflow

The Makefile provides a consistent developer workflow:

```sh
make up       # generate secrets and start/rebuild containers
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
- Planned microservice evolution.

This report explains the work from the role and team handoff perspective.

## Validation Performed

The following checks were completed:

```sh
dotnet build backend/Ecommerce.slnx --configuration Release
docker compose --env-file .env.example config --quiet
docker compose --env-file .env.example build api ef-update
git diff --check
```

The backend solution built successfully. Compose configuration validation
passed. The API and migration images built successfully. The final Git diff had
no whitespace errors.

## What Is Not Implemented Yet

This work establishes the platform but does not claim the entire microservices
module is complete. The following remain team work:

- Domain entities and business rules.
- Real API endpoints.
- Authentication and 2FA.
- File upload service or file ownership decision.
- API gateway or nginx routing.
- Angular client and production client image.
- Message broker and event contracts.
- Independent Auth, Game, File, or other domain services.
- Per-service data ownership.
- HTTPS termination.
- Status page aggregating all service health.
- Backups, restore verification, and disaster recovery procedure.
- CI jobs for independent service builds and tests.
- Production observability and centralized logs.

These should be added only after the team agrees on business boundaries. A
service should have a clear responsibility, interface, health endpoint, and
independent build/deployment path before it becomes a separate container.

## Recommended Next Steps

1. Define the first domain model and identify which service owns each entity.
2. Add the first real Core entities and `DbSet` mappings.
3. Generate a migration containing actual tables.
4. Add the first business endpoint to the API.
5. Decide whether the initial API becomes a gateway or whether a separate
   gateway project should be introduced.
6. Create the first independently deployable domain service only when its
   boundary and contract are clear.
7. Add tests and CI validation for each service.
8. Add backups and restore documentation before production deployment.

## Handoff Summary

The backend can now be started by the team with:

```sh
cp .env.example .env
./gen-secrets.sh
docker compose up -d --build
curl http://localhost:8080/health
```

The infrastructure is ready for domain development. The next changes should
extend Core and Infrastructure with real business models, then expose those
models through explicit service interfaces. Keep this report and the root README
updated whenever the architecture or operational workflow changes.
