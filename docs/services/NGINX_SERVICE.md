# Nginx Gateway Service

## Identity

- Compose service: `nginx`
- Source: `nginx/`
- Dockerfile: `nginx/Dockerfile`
- Internal ports: `80` and `443`
- Default host ports: `80` and `443`
- Local fallback ports: `8081` and `8443`
- Angular volume: `angular-assets`

## Role

Nginx is the public entrypoint for the application. It is separate from both
the Angular build container and the API container.

```text
Browser
   ↓ HTTPS
nginx
   ├── Angular static files
   ├── /api/* -> api:8080
   └── /health -> api:8080
```

## Responsibilities

Nginx:

1. Serves the compiled Angular files from `angular-assets`.
2. Redirects HTTP requests to HTTPS.
3. Terminates HTTPS using the generated development certificate.
4. Proxies `/api/` to `api:8080`.
5. Proxies `/health` to `api:8080/health`.
6. Forwards client and proxy headers.
7. Supports WebSocket upgrade headers for future SignalR endpoints.
8. Applies the current `25m` request-size limit.
9. Provides SPA fallback routing to `index.html`.

## Startup Dependencies

Nginx starts only after:

```text
client exits successfully
api is healthy
```

The client completion guarantees Angular files exist in the shared volume. The
API health dependency guarantees the reverse proxy has a ready backend.

The nginx container remains running and should report:

```text
nginx   Up ... (healthy)
```

If nginx cannot start, inspect the client exit code and logs first:

```sh
docker compose ps -a client nginx
docker compose logs client nginx
```

## HTTPS Certificates

`make secrets` retrieves `dev.crt` and `dev.key` from Infisical
`/TLS-certificate` into the project root's runtime folder:

```text
secrets/certs/dev.crt
secrets/certs/dev.key
```

Accept the certificate in your browser or use `curl --cacert secrets/certs/dev.crt`
for local HTTPS checks. Certificate pairs are validated before local files are
updated. Incomplete or mismatched pairs stop preparation.
See [infrastructure secrets](../INFISICAL_INFRASTRUCTURE_SECRETS.md) for renewal.

Compose mounts them read-only into nginx at:

```text
/etc/nginx/certs
```

If the certificates are missing, nginx exits with a message telling the team to
run `make secrets`.

These are development certificates. Production must use a certificate issued by
a trusted authority or an approved internal CA.

## Why Nginx Is Separate

A separate nginx container gives the project a clear gateway boundary:

- The browser does not know the internal API topology.
- Angular builds can be changed independently from proxy configuration.
- HTTPS termination is isolated from application code.
- API and gateway can be restarted or scaled separately.
- The gateway serves the frontend and proxies the single marketplace backend.

## Current Status

Implemented:

- Dedicated nginx Dockerfile.
- Static Angular asset serving.
- SPA fallback.
- HTTP-to-HTTPS redirect.
- Development certificate mounting.
- API and health reverse proxying.
- WebSocket proxy headers.
- Nginx Docker healthcheck.

Still needed:

- Production certificate management.
- Security headers such as CSP and HSTS after deployment policy is agreed.
- Additional route definitions as domain services are added.
- File-upload-specific limits once the upload contract is finalized.
