# SQL Server Service

## Identity

- Compose service: `mssql`
- Docker build directory: `sqlServer`
- Image definition: `sqlServer/Dockerfile`
- Startup script: `sqlServer/init.sh`
- Internal address: `mssql:1433`
- Persistent volume: `mssql-data`

## Role

SQL Server is the durable relational database for application data. It stores
information that must survive container restarts, such as users, products,
profiles, orders, or other entities once the domain is implemented.

The current database is named `Ecommerce` by default. The repository still needs
a final domain data ownership design before multiple business services are
created.

## What It Does

The SQL Server container:

1. Starts from Microsoft's SQL Server image.
2. Reads the SA password from the Docker secret.
3. Starts the SQL Server process.
4. Stores database files in the `mssql-data` named volume.
5. Reports healthy only after it can execute `SELECT 1`.

Compose mounts the secret at `/run/secrets/db_sa_password` and provides that
path through `DB_SA_PASSWORD_FILE`, which is the variable consumed by
`sqlServer/init.sh`. The Compose file also provides
`MSSQL_SA_PASSWORD_FILE` for compatibility with SQL Server image conventions.

The healthcheck uses `sqlcmd` and the same mounted secret used during startup.

## How Other Services Use It

The migration service connects to:

```text
Server=mssql,1433
```

The API uses the same Compose DNS name through its environment configuration.
The API does not connect to `localhost`, because `localhost` inside a container
means that same container.

## Security

The password is not stored in the Dockerfile or committed Compose file. It is
provided through:

```text
secrets/db_sa_password
```

The local `.env` file contains configuration but should not contain production
secrets.

## Why We Need It

This service is required for the current backend because EF Core, migrations,
and the API healthcheck depend on a relational database.

It should remain one database server during development. In the future, logical
or separate databases can be assigned to service owners without allowing one
service to modify another service's private tables directly.

## Current Status

Implemented:

- SQL Server Docker image.
- Secret-based SA password.
- Persistent database volume.
- Readiness healthcheck.
- Compose network integration.

Still needed:

- Domain entities and tables.
- Seed data.
- Backup schedule.
- Restore verification.
- Disaster recovery procedure.
- Final per-service data ownership rules.
