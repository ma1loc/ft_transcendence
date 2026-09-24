# API Service

## Identity

- Compose service: `api`
- Project: `backend/API`
- Image definition: `backend/API/Dockerfile`
- Internal port: `8080`
- Current public endpoint: `GET /health`

## Role

The API service is the application entrypoint. It accepts HTTP requests from the
client or, later, from an API gateway, executes application logic, and returns
responses.

It is currently a foundation service. Business controllers and domain endpoints
have not been added yet.

## What It Does

At startup, `Program.cs`:

1. Reads the database and Redis configuration.
2. Registers `AppDbContext` with SQL Server.
3. Registers the Redis connection multiplexer.
4. Registers SQL Server and Redis health checks.
5. Starts the ASP.NET Core HTTP server.
6. Exposes `/health`.

The API reads the database password from the Docker secret mounted at
`/run/secrets/db_sa_password`.

## How It Communicates

Inside Compose, the API connects to:

```text
SQL Server: mssql,1433
Redis: redis:6379
```

The API is published to the host on port `8080` by default. SQL Server and Redis
are not published directly to the host.

The API waits for `ef-update`, SQL Server, and Redis before starting:

```text
mssql healthy
redis healthy
ef-update successful
        ↓
      api
```

## Healthcheck

The API exposes:

```text
GET /health
```

The endpoint checks:

- SQL Server through EF Core.
- Redis through `RedisHealthCheck`.

Docker checks the endpoint with `curl`. A running process is therefore not
considered ready if one of its critical dependencies is unavailable.

## Docker Build

The Dockerfile uses two stages:

```text
SDK image       -> restore and publish API
ASP.NET image   -> run only the published application
```

The SDK is needed to build the application. The runtime image is used to keep
the running container smaller and focused on serving the API.

## Why We Need It

This service is required. It is the backend entrypoint for the application and
will eventually host or route all business APIs.

Without it, the frontend has no HTTP backend and the other containers have no
application layer using them.

## Current Status

Implemented:

- ASP.NET Core application.
- SQL Server registration.
- Redis registration.
- Health endpoint.
- Multi-stage Docker image.
- Docker healthcheck.

Still needed:

- Business entities and services.
- Authentication and authorization.
- Real REST endpoints.
- API gateway or gateway integration.
- Request logging and production observability.
