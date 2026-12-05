# 04 — HTTPS, Nginx, and network boundaries

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Commands](03-environments-and-commands.md) · Next: [Secrets](05-secrets-and-identity.md)

## Presentation message

“I configured Nginx as the HTTPS entry point for the website and backend. That gives the browser a common origin and keeps internal service addresses inside Docker.”

Gateway work starts in `9e14acb3`, with later changes for rate limiting, API docs, uploads, OAuth, Stripe, and status reporting.

## Route-by-route explanation

| Incoming path | Gateway behavior | Why it exists |
| --- | --- | --- |
| HTTP requests | `301` redirect to HTTPS using the configured public port | Support both local `8443` and standard `443` |
| `/` and Angular routes | Serve static assets; fall back to `index.html` | Angular resolves client-side routes after page load |
| `/api/` | Forward to `api:8080`, apply gateway traffic limit, forward upgrade headers | Normal API calls and SignalR traffic |
| `/api/images/...` | Follow the API route to the backend's static upload middleware | Image files live on the API upload volume |
| `/health` | Forward exact readiness request | Used by health probes |
| `/health/status` | Forward exact JSON operational report request | Human/tool-readable status data |
| `/signin-google` | Forward Google middleware callback with public host/scheme information | Complete the external sign-in redirect flow |
| `/swagger` | Forward development Swagger page/assets | Explore the API |
| `/openapi/` | Forward OpenAPI JSON | Supply Swagger's contract document |
| Exact `/api/stripewebhooks` | POST-only, 64 KiB body limit, dedicated allowance, original body/signature forwarding | Receive signed Stripe events independently of ordinary API bursts |

TLS terminates at Nginx using mounted `dev.crt` / `dev.key` filenames and TLS 1.2/1.3. In the production template those same filenames are intended to hold the configured production-origin certificate pair. TLS between the public browser and gateway is distinct from the internal HTTP connection to the API.

## Explain the entrypoint

[docker-entrypoint.sh](../../nginx/docker-entrypoint.sh) checks that the certificate and key are nonempty. It substitutes `HTTPS_PORT` into the configuration template and runs Nginx in the foreground. It does not generate certificates. Current provisioning fetches them from Infisical.

The development certificate must be trusted by the client or explicitly supplied to a request tool. Checking that files exist does not establish that a certificate is trusted, unexpired, or valid for a particular hostname.

## Forwarded headers and client identity

The API's [forwarding configuration](../../backend/API/Extensions/ForwardedHeadersExtensions.cs) processes `X-Forwarded-For` and `X-Forwarded-Proto`, with `ForwardLimit = 1`. Compose supplies the known Nginx address. Nginx sets the client address from its own connection rather than accepting an arbitrary incoming forwarding chain.

This matters because the backend sees Nginx's socket address. Without trusted forwarding, per-IP limits can put every visitor into the proxy's bucket and authentication callbacks can use the wrong public scheme. The gateway's stable proxy-network address connects the infrastructure configuration to application security behavior.

If a public CDN or additional proxy is added, real-client-IP handling needs to be checked across that extra hop. The current production template alone does not demonstrate that configuration.

## Body sizes and protocols

Nginx allows ordinary bodies up to `30m`. The API's ordinary upload request limit is 30 MiB and each image limit is 5 MiB. The import controller declares a larger 100 MiB limit, but requests through Nginx still encounter the gateway's 30 MiB cap. Explain the effective path, rather than promising 100 MiB end to end.

The `/api/` route forwards upgrade headers for the real-time hub. The exact webhook route clears upgrade/connection headers and preserves the request body plus `Stripe-Signature`; the backend owns cryptographic signature verification.

## Read-only demonstration

On a prepared local stack using the development ports:

```bash
curl -I http://localhost:8081/
curl --cacert secrets/certs/dev.crt https://localhost:8443/health
curl --cacert secrets/certs/dev.crt https://localhost:8443/openapi/SouqCraft.json
```

The OpenAPI request requires a Development API. A correct proxy route cannot expose an endpoint that the application has not mapped.

## File references

[Nginx configuration](../../nginx/nginx.conf), [image](../../nginx/Dockerfile), [entrypoint](../../nginx/docker-entrypoint.sh), [Compose](../../docker-compose.yml), [forwarding extension](../../backend/API/Extensions/ForwardedHeadersExtensions.cs). Individual explanations and evidence: [Infrastructure catalog](13-files-infrastructure.md), [Backend catalog](14-files-backend.md).
