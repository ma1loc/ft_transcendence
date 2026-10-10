# EF Update Service

## Identity

- Compose service: `ef-update`
- Dockerfile: `backend/API/Dockerfile`, target `efupdate`
- Image base: .NET SDK
- Lifetime: one-shot job
- Command: `dotnet ef database update`

## Role

`ef-update` applies Entity Framework Core migrations to SQL Server before the
API starts. It prepares the database schema; it does not serve HTTP requests and
is a one-shot job supporting the marketplace backend.

## What It Does

The migration container:

1. Installs the pinned `dotnet-ef` tool.
2. Copies the backend source into the image.
3. Restores the API and referenced projects.
4. Builds the startup project.
5. Waits for SQL Server to be healthy.
6. Reads the database password from the Docker secret.
7. Executes `dotnet ef database update`.
8. Exits with success or failure.

Compose invokes EF with:

```sh
--project Infrastructure/Infrastructure.csproj
--startup-project API/API.csproj
```

This means Infrastructure owns the context and migrations, while API provides
the startup configuration required by EF tooling.

## Startup Flow

```text
mssql healthy
     ↓
ef-update runs pending migrations
     ↓
ef-update exits successfully
     ↓
api is allowed to start
```

The API uses this Compose dependency:

```yaml
depends_on:
  ef-update:
    condition: service_completed_successfully
```

If migration fails, the API is not started against a potentially incomplete
schema.

## Why We Need It

This service is required for the current migration-based startup workflow. It
keeps schema changes explicit, versioned, and independently diagnosable.

It is preferable to silently calling `Database.Migrate()` inside API startup
because:

- Migration failures are separate from API failures.
- Multiple API replicas do not all try to migrate at once.
- Deployment logs clearly show whether schema preparation succeeded.
- Database changes remain visible in source-controlled migration files.

For a simple single-container prototype, migrations could run manually or from
the API, but that is not the chosen project workflow.

## Current Status

Implemented:

- Dedicated migration target in the shared API Dockerfile.
- Pinned EF CLI version.
- Secret-based SQL connection.
- SQL Server readiness dependency.
- Successful-completion dependency for API startup.
- Baseline `InitialCreate` migration.

Still needed:

- Real domain entities.
- Migrations that create actual tables.
- Migration rollback/restore procedure.
- CI validation for pending migrations.
