# Stripe test configuration

This configures the existing API container for the payment integration in
PRs #83–#87. It does not merge those PRs, create a payment controller, apply their
migrations, or deploy production. Payment tests require the reviewed backend
code and its database migrations in an isolated local/staging environment.

## Files and credentials

| Value | Destination | Commit it? |
| --- | --- | --- |
| Test API secret key (`sk_test_...`) | `secrets/stripe/test.env`: `Stripe__SecretKey` | No |
| Matching webhook signing secret (`whsec_...`) | Same file: `Stripe__WebhookSecret` | No |
| Test publishable key (`pk_test_...`) | `stripePublicKey` in both Angular environment files | Yes; it is public |

All three values must correspond to the same Stripe test account/sandbox.
The private file is an environment file, not a Docker image build input.
Compose loads it only into `api`; ASP.NET Core maps `__` to `:` and the payment
code reads `Stripe:SecretKey` and `Stripe:WebhookSecret`.

`gen-secrets.sh` creates the Stripe directory with mode `700` and its file with
mode `600`. It creates blank values only if the file does not exist and never
replaces supplied credentials. `.gitignore` excludes the directory, and Docker
build contexts exclude secret files. Do not move the values into the shared
root `.env`, Dockerfile `ENV`/`ARG`, appsettings, frontend code, or CI logs.

Enter or replace credentials from a terminal:

```sh
make stripe-config
```

Input is hidden. Enter keeps an existing value, both values are validated, and
the file is replaced atomically only after valid test credentials are supplied.
The helper rejects live secret keys and does not print saved values.

## Local webhook forwarding

Install the [Stripe CLI](https://docs.stripe.com/cli/install), authorize it
against the correct sandbox, then run on the host:

```sh
stripe login
stripe listen \
  --forward-to https://localhost:8443/api/stripewebhooks \
  --skip-verify \
  --events payment_intent.succeeded,payment_intent.payment_failed,payment_intent.canceled,charge.refunded,refund.updated
```

Use your configured `HTTPS_PORT` if it differs from `8443`. `--skip-verify` is
only for the generated self-signed localhost certificate. Keep the listener
running, and save its printed signing secret through `make stripe-config`.
Restarting a listener does not necessarily change its secret; check the value
rather than assuming a restart rotates it. Do not paste private values into chat.

After the backend code and migrations have been reviewed and integrated into
the test checkout, use `make up` to build/start the local stack. For a running
test stack, load changed credentials by recreating the API:

```sh
docker compose up -d --no-deps --force-recreate api
```

Restarting an existing container does not reload Compose environment values.
Changing the Angular publishable key requires rebuilding the client assets.

## Public staging destination

In the intended sandbox, create a destination under Workbench > Webhooks for
`https://YOUR-STAGING-DOMAIN/api/stripewebhooks`, and select the five events
listed in the CLI command. Use the snapshot event format expected by the current
backend handler, and confirm its API version with the backend owner.

Use a publicly trusted TLS certificate and a direct HTTPS URL without redirects.
Save that destination's signing secret in the staging API configuration; the
Dashboard secret is different from the local CLI secret. Do not reuse localhost
certificates or CLI-forwarding configuration for a public deployment.

The exact nginx location preserves the body and signature, omits WebSocket
upgrade headers, accepts POST only, and caps the body at 64 KiB. Its separate
20 requests/second allowance (burst 100) bounds callback traffic. The ASP.NET
per-client policy exempts only POSTs to this path so webhook bursts do not use
the ordinary client allowance. The backend must still validate signatures and
deduplicate events. Other routes retain their existing limits.

## Persistence, CI, and replacement

Git push/merge does not delete an existing ignored secret file. A new clone,
another teammate's machine, and a deployment server must provision their own
credentials. The Git branch contains configuration, not a credential backup.

`make down`, `make clean`, `make fclean`, and `make re` preserve `secrets/`.
`fclean` and `re` still delete local application data volumes. Manually deleting
the directory removes its local credentials; restore them from secure storage
or replace them through Stripe. The generator cannot recreate Stripe-issued keys.
Keep a secure copy outside the checkout, or provision from your secret manager.
Existing disaster archives include `secrets/` and must be handled as sensitive.

The build-only GitHub workflow uses the generator's blank Stripe configuration.
It validates Compose and builds images without real Stripe credentials. A
future integration-test/deployment job must inject its own test credentials at
runtime through protected configuration, without logging them or baking them
into images. Credentials shared in chat or committed accidentally should be
replaced in Stripe and updated locally with `make stripe-config`.

## Verification after backend integration

Check a successful payment, a declined payment, cancellation, full refund and
refund updates through the application. Verify both the Stripe delivery result
and the corresponding database state. Replay a real application's webhook to
check deduplication, retry API calls with the same idempotency key, and withhold
delivery while testing the reconciliation worker. Invalid signatures must be
rejected. CLI fixture events may lack the application's required order records.

An isolated proxy test proves forwarding, not actual order payment processing.
A `404` from the current checkout means the backend controller is absent; do not
add a dummy success endpoint just to make Stripe show a successful delivery.

## Configuration validation performed

The backend Release build passed with one existing unread-parameter warning in
`AccountController`. Compose validation and shell syntax checks passed. Resolved
Compose configuration confirmed that only `api` receives the Stripe credentials,
neither private value appears in tracked files or build settings, and the two
frontend environments use the same test publishable key.

Isolated checks with synthetic credentials verified hidden terminal input,
retention on Enter, rejection of live keys/invalid signing secrets without
overwriting the file, and preservation during repeated secret generation.
A fresh setup prepared a blank file with directory/file permissions `700`/`600`.

A temporary nginx container forwarding to a fixture server preserved a raw
UTF-8 payload, signature, path/query, and upstream rejection over HTTPS. It
replaced incoming forwarded headers, rejected non-POST requests, and rejected
bodies larger than 64 KiB. A separate local ASP.NET harness using the actual
rate policy confirmed webhook POSTs remain accepted after the normal client
allowance is exhausted, while other methods/routes remain limited.

These checks used no Stripe API calls or real payments. Payment/refund/database
verification remains pending backend PR integration. A full Angular build was
not run locally because Node/npm are unavailable in the validation environment;
the existing GitHub frontend build remains the compilation check.
