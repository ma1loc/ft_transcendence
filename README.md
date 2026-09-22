# ft_transcendence

Full-stack project foundation using ASP.NET Core, Entity Framework Core, SQL
Server, Redis, Docker Compose, and Angular as the planned client framework.

This repository is currently at the backend infrastructure stage. The API,
database container, Redis container, migration workflow, and health checks are
implemented. Domain entities, business endpoints, the Angular application, and
the final microservice split still need to be added.

## Repository Structure

```text
ft_transcendence/
├── backend/
│   ├── API/
│   ├── Core/
│   ├── Infrastructure/
│   ├── ef-update/
│   ├── Ecommerce.slnx
│   └── .dockerignore
├── client/
├── docs/
├── sqlServer/
├── .github/
├── docker-compose.yml
├── Makefile
├── gen-secrets.sh
├── .env.example
├── Modules.md
├── project_folder_structure.md
└── LICENSE
```

## Root Files And Folders

### `backend/`

Contains the .NET solution and all current backend projects. The backend is
split by responsibility into API, domain/core, and infrastructure code.

### `client/`

Reserved for the Angular frontend. It is currently empty, so there is no client
Dockerfile or frontend build yet.

### `docs/`

Project documentation, course material, team planning, and architecture notes.
These documents describe requirements and planned work; they are not runtime
code. The role handoff report is
[`docs/DEVOPS_MICROSERVICES_BACKEND_REPORT.md`](docs/DEVOPS_MICROSERVICES_BACKEND_REPORT.md).
It explains the completed DevOps/backend work, design decisions, validation,
limitations, and recommended next steps for the team.

### `sqlServer/`

Builds and starts the SQL Server container. Its `Dockerfile` uses the Microsoft
SQL Server image, while `init.sh` reads the SA password from a mounted Docker
secret before starting SQL Server.

### `.github/`

Contains GitHub configuration. The `workflows/` subfolder is reserved for CI
and automation workflows.

### `docker-compose.yml`

Defines the local backend runtime:

- `mssql`: SQL Server with a persistent volume and readiness check.
- `redis`: Redis with append-only persistence and readiness check.
- `ef-update`: one-shot EF Core migration job.
- `api`: ASP.NET Core HTTP API with a healthcheck.

All services use the internal `backend` Docker network. Containers communicate
using service names such as `mssql` and `redis`, never `localhost`.

### `Makefile`

Provides shortcuts for common Compose operations:

| Command | Purpose |
| --- | --- |
| `make` or `make up` | Generate secrets and start/rebuild containers |
| `make down` | Stop containers |
| `make clean` | Stop containers |
| `make fclean` | Stop containers, remove volumes/images, delete local secrets |
| `make re` | Fully clean and start again |
| `make secrets` | Generate the local database secret |

### `gen-secrets.sh`

Creates `secrets/db_sa_password` using random data. The generated secret is
ignored by Git and mounted into SQL Server, the API, and the migration
container.

### `.env.example`

Template for non-secret environment configuration:

- API port and environment.
- SQL Server service, database, and user.
- Secret-file location.
- Redis connection address.

Copy it to `.env` before starting Compose. Do not commit `.env`.

### `Modules.md`

Team responsibility and grading requirements. It describes planned features and
ownership, not necessarily implemented code.

### `project_folder_structure.md`

Initial project layout proposal. The actual repository may contain more files
than this early planning document.

### `LICENSE`

Project licensing information.

## Backend Projects

### `backend/API/`

The executable ASP.NET Core application. It is the HTTP entrypoint and owns
runtime configuration and dependency registration.

Important files:

- `API.csproj`: Web project targeting .NET 10 and referencing Core and
  Infrastructure.
- `Program.cs`: registers EF Core, SQL Server, Redis, health checks, and the
  `/health` endpoint.
- `RedisHealthCheck.cs`: pings Redis and reports its availability.
- `appsettings.json`: default ASP.NET logging and host configuration.
- `appsettings.Development.json`: development-specific settings.
- `API.http`: local HTTP request scratch file for VS Code/ASP.NET tooling.
- `Properties/launchSettings.json`: local launch profiles.
- `Dockerfile`: multi-stage build that publishes the API into a runtime image
  and installs `curl` for the container healthcheck.

Current API endpoint:

```text
GET /health
```

The endpoint checks both SQL Server through EF Core and Redis through the custom
health check. Business endpoints have not been implemented yet.

### `backend/Core/`

The domain layer. It should contain business entities, value objects, domain
rules, and interfaces that do not depend on ASP.NET, SQL Server, Redis, or
Docker.

Current state:

- `Core.csproj` targets .NET 10.
- `Class1.cs` is only a placeholder.
- No domain entities or business rules exist yet.

The intended dependency direction is that Core remains independent while other
projects depend on it.

### `backend/Infrastructure/`

The persistence and external-system integration layer. It currently contains:

- `Infrastructure.csproj`: references Core and includes EF Core SQL Server and
  design-time packages.
- `Class1.cs`: defines the empty `AppDbContext`.
- `AppDbContextFactory.cs`: lets EF CLI commands create a context without
  requiring the runtime Docker secret.
- `Migrations/`: versioned EF Core database changes.

When entities are added, this project will contain their database mappings,
`DbSet` properties, repositories, and migrations. It should not contain HTTP
controllers or frontend code.

### `backend/ef-update/`

Contains the Dockerfile for the migration image. The image installs
`dotnet-ef`, copies the backend source, restores dependencies, and builds the
API/startup project.

The Compose command then runs:

```sh
dotnet ef database update
```

This container applies pending migrations and exits. It does not serve HTTP
traffic.

### `backend/Ecommerce.slnx`

The .NET solution file containing the API, Core, and Infrastructure projects.
Build the complete backend with:

```sh
dotnet build backend/Ecommerce.slnx --configuration Release
```

### `backend/.dockerignore`

Excludes build artifacts, environment files, and local secrets from backend
Docker build contexts.

## Dependency Direction

```text
API
├── depends on Core
└── depends on Infrastructure
    └── depends on Core

Core
└── depends on no application project
```

The API configures Infrastructure at startup. Infrastructure owns database
access, while Core should remain independent of infrastructure technology.

## Database And Migrations

`AppDbContext` is EF Core's unit-of-work/session object for the application
database. It will eventually expose entity sets such as users, games, or other
service-owned data.

The checked-in `InitialCreate` migration is intentionally empty because no
entities exist yet. It is a valid baseline for the migration pipeline. After
adding an entity, create a migration from the repository root:

```sh
dotnet ef migrations add <MigrationName> \
  --project backend/Infrastructure/Infrastructure.csproj \
  --startup-project backend/API/API.csproj \
  --output-dir Migrations
```

The migration has two directions:

- `Up`: applies the schema change.
- `Down`: reverses the schema change.

The migration container waits for SQL Server's healthcheck. The API waits for
the migration container to complete successfully before starting.

## Health And Startup Flow

```text
SQL Server healthcheck ─┐
                        ├──> ef-update applies migrations ──> API starts
Redis healthcheck ──────┘                                      │
                                                               └──> /health
```

Start the backend from the repository root:

```sh
cp .env.example .env
./gen-secrets.sh
docker compose up -d --build
docker compose ps
curl http://localhost:8080/health
```

The API is exposed on the host at port `8080` by default. SQL Server and Redis
are internal Compose services and are not published directly to the host.

Inspect logs with:

```sh
docker compose logs -f api
docker compose logs -f ef-update
```

## Configuration And Secrets

Configuration is supplied through `.env` and Docker Compose environment values.
The database password is supplied separately through the Docker secret:

```text
secrets/db_sa_password
```

Never commit:

- `.env`
- `secrets/`
- Production passwords, tokens, certificates, or connection strings

The local database and Redis data use named Docker volumes:

- `mssql-data`
- `redis-data`

Remove them only when intentionally resetting local data:

```sh
make fclean
```

## Planned Microservice Evolution

The current API is a foundation, not the final business microservice
architecture. Services should be split after the domain boundaries are defined.
Likely future boundaries include authentication, file management, and game or
user-related services, but each service must own a clear responsibility and
interface.

The expected future shape is:

```text
Client
  │
  ▼
Gateway / nginx
  │
  ├── Auth service
  ├── File service
  ├── Game service
  └── Other domain services
          │
          ├── SQL Server / service-owned data
          ├── Redis for infrastructure concerns
          └── Message broker for asynchronous events
```

Each future service should have its own ASP.NET Core project, Dockerfile,
health endpoint, configuration, tests, and clearly documented REST or message
contracts. Do not create containers without a real business boundary.

## Current Limitations

- The Angular client has not been implemented.
- The API has no domain/business endpoints yet.
- Core contains no entities or domain rules.
- The initial migration creates no tables.
- No API gateway/nginx, message broker, HTTPS termination, 2FA, file service,
  status page, backups, or CI pipeline has been implemented yet.
- The final service data ownership model still needs to be designed.

## Documentation Rule

Whenever a project, folder, service, endpoint, environment variable, Docker
workflow, migration workflow, or architectural dependency changes, update this
README in the same change. Keep the distinction between implemented and planned
features accurate.
