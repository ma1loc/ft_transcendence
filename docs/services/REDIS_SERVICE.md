# Redis Service

## Identity

- Compose service: `redis`
- Image: `redis:8-alpine`
- Internal address: `redis:6379`
- Persistent volume: `redis-data`

## Role

Redis is a fast in-memory infrastructure service. It is intended for data that
must be accessed quickly or shared temporarily between application instances.

Appropriate uses include:

- Caching.
- Rate-limiting counters.
- Temporary state.
- Distributed coordination when explicitly designed.

Redis is not a replacement for SQL Server and must not be used as a shortcut for
one service to edit another service's private data.

## What It Does

Compose starts Redis with append-only persistence:

```text
redis-server --appendonly yes
```

Its data is stored in the `redis-data` volume. The container healthcheck runs
`redis-cli ping` and reports healthy when Redis responds.

The API creates a Redis connection using:

```text
REDIS_CONNECTION=redis:6379
```

The API's `RedisHealthCheck` sends a ping through that connection.

## How It Communicates

The API resolves Redis through Docker's internal DNS name:

```text
redis:6379
```

No host port is required for the current setup. Keeping Redis internal avoids
exposing an infrastructure service directly to users.

## Why We Need It

Redis is currently required by the API because:

- The API registers a Redis connection.
- The API health endpoint checks Redis.
- Compose waits for Redis to become healthy before starting the API.

For the future application, Redis becomes especially useful for caching,
rate-limiting, session-related temporary state, or distributed coordination.
If the team later removes every Redis feature and health dependency, it could be
removed from the initial deployment, but it should not be used for permanent
business records.

## Current Status

Implemented:

- Redis Compose service.
- Append-only persistence.
- Persistent volume.
- Internal network connection.
- Docker readiness check.
- API connection and health check.

Still needed:

- A documented cache policy.
- Cache invalidation rules.
- Rate-limiting implementation if selected.
- Memory limits and eviction policy for production.
