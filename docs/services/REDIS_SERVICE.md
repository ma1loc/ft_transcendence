# Redis Service

## Identity

- Compose service: `redis`
- Image: `redis:8-alpine`
- Internal address: `redis:6379`
- Persistent volume: `redis-data`

## Role

Redis is a shared in-memory data store used by the API for product read caching.
SQL Server remains the source of truth for products and API keys.

## Product cache policy

The API caches:
- Product list pages, with the complete normalized query parameters in the key.
- Individual product records.
- Product brand and type lists.

Entries expire after five minutes. Cache keys include a shared product-cache
version. After a product is created, updated, or deleted, the API increments
that version. New requests therefore use a fresh namespace instead of serving
old entries. Old entries expire naturally; the application does not use Redis
`KEYS` or scan the keyspace during normal requests.

Redis is an optimization, not the source of truth. A Redis outage currently
causes cache operations to fail; production deployments should decide whether
to fail open to SQL Server or fail health checks based on their availability
requirements.

## Connection

The API uses `REDIS_CONNECTION=redis:6379` and a singleton
`IConnectionMultiplexer`. Redis remains internal to the Docker network and
must not be exposed directly to clients.


## API key-protected product API

External integrations use the read-only `/api/external/products` routes with
the `X-Api-Key` header. These routes share the same Redis cache keys as the
public product routes. API keys cannot create, update, or delete products.
