# Stripe test configuration

This guide covers the DevOps configuration for Stripe test payments. The current
checkout already contains the PaymentIntent, webhook, refund, reconciliation,
and webhook-receipt migration code. These changes do not merge PRs #83–#87,
apply database migrations, restart the application stack, or deploy production.
Review and test the payment code and migrations before deployment.

## 1. Private backend settings

| Value | Destination | Commit it? |
| --- | --- | --- |
| Test API secret (`sk_test_...`) | `secrets/stripe/test.env`: `Stripe__SecretKey` | No |
| Webhook signing secret (`whsec_...`) | Same file: `Stripe__WebhookSecret` | No |
| Test publishable key (`pk_test_...`) | `stripePublicKey` in both Angular environment files | Yes; public |

Use the same Stripe test account/sandbox for all three. The supplied test secret
has been saved locally; the webhook secret is still blank because no public
webhook destination has been configured. Do not invent a signing secret or use
the API secret in its place. Replace the test API secret shared in chat through
the Stripe Dashboard, then update the private file locally.

Compose loads this file only into `api` at container creation. ASP.NET Core maps
`Stripe__SecretKey` and `Stripe__WebhookSecret` to `Stripe:SecretKey` and
`Stripe:WebhookSecret`, which the existing backend reads. Other services,
including the database, backup container, EF job, frontend, and nginx, do not
receive Stripe credentials.

`gen-secrets.sh` creates blank settings on a fresh clone, with directory/file
permissions `700`/`600`, and preserves existing credentials. Git ignores
`secrets/`; Docker build contexts exclude secrets and local environment files.
No Stripe secrets are added to appsettings, Dockerfile ENV/ARG, frontend code,
shared `.env`, or CI. Runtime environment values remain visible to administrators
with Docker access; protect access to the host and Docker daemon.

When both values are available, use:

```sh
make stripe-config
```

The helper hides input, retains a saved value on Enter, rejects live API keys
and malformed signing secrets, and replaces the file atomically only when both
values validate. The filename typo `tet.envs` has been corrected to `test.env`.
Until a webhook destination exists, edit only `Stripe__SecretKey` in the private
file with your editor if you need to replace the API key, leaving
`Stripe__WebhookSecret=` blank. Do not paste secret values into chat or shell
commands, or move this file to a public directory.

Blank API credentials keep payment creation unavailable and disable
reconciliation. With a valid API key but a blank webhook secret, payment API
calls and reconciliation are available, while the webhook returns `503`.

## 2. Browser testing on localhost, without Stripe CLI

The current website address is `https://localhost:8443`. The browser can contact
Stripe using the test publishable key, and the API can make outbound Stripe
requests using the test secret. Stripe cannot send direct webhook requests to
localhost: from Stripe's servers, localhost does not identify your computer.
No Stripe CLI is required to make a payment through the website.

However, the current Angular checkout is still a mock: `payment-step.html`
contains ordinary card inputs, `PaymentStep` only emits navigation events, and
the review Pay button has no payment handler. Updating the publishable key
configures the account for the frontend teammate; it does not implement payment
collection. The existing `@stripe/stripe-js` dependency is already installed.

The frontend integration still needs to:

1. Create an application order with `POST /api/orders` as the signed-in buyer.
2. Call `POST /api/payments/{orderId}/intent`; use the returned `clientSecret`.
   The server determines amount/currency and uses its own idempotency key.
3. Load Stripe.js with `environment.stripePublicKey` and mount Stripe's Payment
   Element. Replace the mock card inputs with Stripe-managed fields.
4. Confirm the payment through Stripe.js with a return URL on this website.
5. Read `GET /api/orders/{orderId}` for authoritative payment status. A browser
   redirect alone must not mark an order Paid.

The API key never belongs in this flow. Do not send card numbers to this API.
Frontend integration is separate from this DevOps change and remains pending.
See [Stripe's payment integration guide](https://docs.stripe.com/payments/payment-element).

Without webhook delivery, the existing reconciliation worker polls Stripe every
15 minutes when the API key is configured. It scans up to 100 eligible recent
orders per pass, so a larger backlog can take multiple intervals. It can recover
missed payment/refund state; it does not test webhook delivery, signatures, event
receipts, or duplicate-event handling.

## 3. HTTPS webhook forwarding

Nginx now has an exact route for `POST /api/stripewebhooks` that:

- Proxies to `http://api:8080` without rewriting the path, query, body, or
  `Stripe-Signature` value.
- Sets the forwarded scheme to HTTPS and replaces incoming forwarded IP headers.
- Omits WebSocket upgrade headers on webhook requests.
- Enforces POST and a 64 KiB request limit matching the controller.
- Uses a separate allowance of 20 requests/second, burst 100.

The ASP.NET per-client policy exempts POSTs to this path so webhook bursts do
not consume the ordinary client allowance. Nginx still bounds callback traffic;
the API port is internal. Signature validation and deduplication remain in the
existing backend. Other routes retain their limits. An upstream error remains
an error so Stripe can retry instead of receiving a false acknowledgement.

## 4. Public webhook setup later, using only the Dashboard

A public HTTPS test server (or a temporary public HTTPS tunnel to localhost)
is required for direct webhook delivery. Buying a domain is one option; a domain
alone without a reachable server does not make localhost reachable. No tunnel,
DNS, account endpoint, or hosting has been configured by this change.

When the reviewed code is ready on an isolated public test server:

1. Install a publicly trusted TLS certificate. The generated self-signed
   localhost certificate is for local use only. Adapt the server's certificate
   mount to provide the files nginx expects at `/etc/nginx/certs/dev.crt` and
   `/etc/nginx/certs/dev.key`, or update those paths for the server's TLS setup.
2. In the correct Stripe sandbox/test account, open Workbench > Webhooks and
   add an event destination for
   `https://YOUR-TEST-DOMAIN/api/stripewebhooks`. Use the exact HTTPS URL without
   redirects. Choose snapshot events, and confirm the API version with the
   backend owner.
3. Select these five events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`
   - `charge.refunded`
   - `refund.updated`
4. Reveal that destination's `whsec_...` signing secret and save it privately
   using `make stripe-config` on the test host. This is separate from the API
   secret and belongs to this specific destination.
5. Load the updated runtime configuration by recreating the test API container
   as described below, then make a test payment through the website.
6. Inspect event deliveries in Stripe and verify the corresponding order state
   in the application/database. Retry a delivery from the Dashboard to test
   deduplication.

See [Stripe's webhook setup documentation](https://docs.stripe.com/webhooks).
Registering a Payment Link or a Dashboard-only payment does not test this
application's order and PaymentIntent flow.

## 5. Load changes into a reviewed local/test stack

These commands are instructions to run after code/migration review. They were
not run against the existing application containers as part of this change.

```sh
make up
```

This builds the images and starts the local stack. It also runs the existing
`ef-update` migration job before the API starts. Use only a disposable test
database until payment migrations and schema integration have been verified.
The `StripeProcessedEvents` table must be present for webhook receipt tracking.

For credential changes only on an already built test stack:

```sh
docker compose up -d --no-deps --force-recreate api
```

Restarting a container does not reload its environment file. This command does
not rebuild backend code or apply migrations. Angular environment changes
require rebuilding the client assets; nginx route changes require rebuilding
and recreating nginx. `make up` handles all three in the reviewed local stack.
An Angular production build still uses test keys here; it is not a production
payment deployment.

## 6. Test checklist

After the frontend integration and migration review, use the website in test
mode and compare the Stripe Dashboard with application order state:

| Scenario | Action and expected result |
| --- | --- |
| PaymentIntent | Create an order and start payment twice before it is paid; both requests refer to the same PaymentIntent. |
| Success | Pay using `4242 4242 4242 4242`, a future expiry, and any three-digit CVC; verify Stripe succeeds and the order becomes Paid. |
| Decline | Use `4000 0000 0000 9995` for insufficient funds; verify failure in Stripe and PaymentFailed locally after webhook/reconciliation. |
| Cancellation | Cancel an unconfirmed test intent in the Dashboard; verify `payment_intent.canceled` and Cancelled state through the webhook. |
| Refund | As Admin, call `POST /api/payments/{orderId}/refund` for a paid test order; inspect refund events and Refunded state. Repeat to verify no second refund. |
| Refund update | Inspect the actual `refund.updated` event when emitted for the test refund, its delivery, and the resulting state; a pending refund must not be treated as complete. |
| Webhook auth | On a configured endpoint, missing/invalid signatures must return `400`; valid events must be verified before handling. |
| Retry | Resend the same application's event from Stripe; processing is idempotent, with one stored receipt for that event ID. |
| Reconciliation | Withhold delivery on an isolated test destination, complete a payment/refund, and verify order convergence after the worker scans it. |

Use [Stripe's current test-card reference](https://docs.stripe.com/testing).
Success and decline tests must use separate orders. Generic provider fixtures
without application order metadata do not prove order/payment integration.
Webhook tests remain pending while only localhost is available. The frontend
has no refund UI yet; use the authenticated Admin API or test Dashboard for that
part. Do not use production credentials or deploy payment changes to production.

## 7. Persistence and CI

Git push/merge does not remove an ignored secret file. New clones, teammates,
and servers must provision their own credentials. `make down`, `make clean`,
`make fclean`, and `make re` now preserve `secrets/`; `fclean` and `re` still
remove local application data volumes. Rotate or delete credentials explicitly.

Disaster archives include `secrets/` and must be treated as sensitive. Keep a
secure copy outside the checkout or provision from a secret manager: Stripe
credentials cannot be regenerated by `gen-secrets.sh`.

The existing build-only CI generates blank Stripe settings, validates Compose,
and builds images without payment credentials. It does not deploy, run Stripe
transactions, or establish migration/database integration correctness.

## 8. Validation for this change

- Backend Release build: passed with zero warnings/errors.
- Angular production build in a temporary Docker build image: passed with one
  existing CommonJS optimization warning for `qrcode`.
- Compose and shell syntax validation: passed. Resolved configuration confirmed
  only the API receives Stripe settings, no supplied secret appears in tracked
  files or build settings, and permissions/ignore rules protect the local file.
- Isolated credential-helper checks: blank setup, hidden input, Enter retention,
  rejection of live keys and malformed signing secrets without overwriting,
  `700`/`600` permissions, and preservation during repeated setup all passed.
- A temporary nginx container with a synthetic upstream preserved a raw UTF-8
  body, signature and path/query over HTTPS, replaced forwarded headers, omitted
  upgrade headers, preserved upstream rejection, rejected non-POST methods and
  oversized bodies, and retained the HTTP-to-HTTPS redirect.
- A temporary ASP.NET harness using the actual API rate policy confirmed webhook
  POST bursts remain accepted after the ordinary allowance is exhausted, while
  other methods and routes still receive `429`.

No Stripe API calls, real test payments, migrations, or production deployments
were performed. The existing local application containers were left running
with their previous images/configuration. Website payment tests still need the
frontend integration; direct webhook tests additionally need a public HTTPS
address and its signing secret.
