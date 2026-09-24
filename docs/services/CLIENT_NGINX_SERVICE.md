# Angular Client Service

## Identity

- Compose service: `client`
- Source: `client/`
- Dockerfile: `client/Dockerfile`
- Lifetime: one-shot asset publisher
- Shared volume: `angular-assets`

## Role

The client service builds the Angular application. It does not serve HTTP and
does not terminate HTTPS. After the build succeeds, it copies the compiled
Angular files into the shared `angular-assets` volume for the nginx service.

## Docker Build

The Dockerfile uses two stages:

```text
Node image
    ├── install dependencies with npm ci
    ├── build Angular for production
    └── copy browser output into an assets image

Alpine assets image
    └── copy compiled files into the shared volume and exit
```

The production Angular output is:

```text
dist/transcendence-client/browser
```

## Compose Flow

```text
client builds Angular
        ↓
client copies files to angular-assets volume
        ↓
client exits with code 0
        ↓
nginx mounts angular-assets read-only
```

Nginx depends on successful completion of this service before it starts.

## Expected Container State

After a successful startup, this container should show:

```text
client   Exited (0)
```

This is correct. Exit code `0` means Angular built successfully and the files
were copied to `angular-assets`. The client container is not an HTTP server and
should not remain running.

The long-running frontend container is `nginx`:

```text
nginx    Up ... (healthy)
```

This is the same one-shot pattern used by `ef-update`, which exits after
successfully applying database migrations.

## Why We Need It

This service separates frontend compilation from the public gateway. It allows
Angular source changes to be built independently from nginx configuration and
API proxy behavior.

The service is required for the Docker production workflow. For local Angular
development, the team can use `npm start` instead.

## Current Status

Implemented:

- Reproducible `npm ci` installation.
- Angular production build.
- Shared-volume asset publishing.
- Independent client Docker image.

Still needed:

- Real Angular screens and business workflows.
- API client services.
- Authentication and error interceptors.
- Frontend tests.
