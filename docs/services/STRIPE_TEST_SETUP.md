# Stripe test setup with Infisical

The checkout contains PaymentIntent, webhook, refund, reconciliation, and
webhook-receipt migration code. Review the payment PRs, compile the backend,
and review/test migrations before enabling payments on a test stack.
This configuration does not merge PRs or deploy production.

## 1. Provision the credentials

Use the existing `souqCraft` Infisical project, Development (`dev`) environment,
folder `/stripe`. Use the same Stripe test account/sandbox for all three keys:

| Setting | Destination | Visibility |
| --- | --- | --- |
| `Stripe__SecretKey` (`sk_test_...`) | Infisical `/stripe` | Backend only |
| `Stripe__WebhookSecret` (`whsec_...`) | Infisical `/stripe` | Backend only |
| `Stripe__PublishableKey` (`pk_test_...`) | Infisical `/stripe` | Public browser configuration |

Project/domain/environment come from the existing `INFISICAL_*` settings in
`.env`. Enter backend secrets directly in Infisical's UI, not in chat, Git,
Docker build arguments, or `.env`. Grant the existing Infisical user read access
to `/stripe`. No Stripe account password or broad account access is needed.

The signing secret belongs to the specific public test event destination.
It is separate from the API key; another endpoint's secret will not work.
See [Stripe API keys](https://docs.stripe.com/keys) and
[signature verification](https://docs.stripe.com/webhooks/signature).

After provisioning all three entries, set these values in `.env`:

```dotenv
STRIPE_ENABLED=true
INFISICAL_STRIPE_PATH=/stripe
```

Set `STRIPE_ENABLED=false` to start the app before Stripe is ready.

## 2. How loading works

1. `make` checks the saved Infisical login, prompting if login is needed.
2. Compose runs `stripe-secrets` using the pinned CLI image and the existing
   `souqcraft-infisical-auth` login volume.
3. When enabled, it fetches `Stripe__SecretKey`, `Stripe__WebhookSecret`, and
   `Stripe__PublishableKey`.
   Missing/inaccessible entries, malformed values, and live API keys fail the
   job without printing values. Prefix checks do not verify credentials with
   Stripe or prove they belong to the same account.
4. All three values are published together in the `stripe-secrets` Docker
   volume. Failed fetching keeps the previous generation and blocks dependent
   API startup. An already running API keeps its in-memory settings.
5. The API mounts this volume read-only at `/run/secrets/stripe` and reads
   the three files under `current/` at startup. The authenticated endpoint
   `GET /api/payments/config` returns only the publishable key to Angular.

With `STRIPE_ENABLED=false`, the job publishes three empty files without contacting
Infisical. The API then disables reconciliation and returns `503` for payment
creation and webhook handling, while the rest of the application remains usable.

The API does not receive the Infisical login volume. The database, EF job,
frontend, and nginx do not receive Stripe secrets. Values are absent from the
API container environment and images. Docker administrators can access volume
contents; protect host and Docker access. Settings are loaded at startup, not
continuously.

The old ignored `secrets/stripe/test.env` is no longer read or generated.
Existing copies remain untouched; remove them yourself after confirming the
migration. Git and Docker ignore rules still exclude local secret files.

### Local webhook listener

For the first setup, run `make stripe-login`, open the pairing link, and
authorize the same Stripe sandbox as your API key. Run `make stripe-webhook-secret`
and save the printed `whsec_...` as `Stripe__WebhookSecret` in Infisical.
Docker saves the CLI login for later runs.

`make up` starts the listener after nginx is healthy when
`API_ENVIRONMENT=Development` and `STRIPE_ENABLED=true`. If the CLI needs
authorization, an interactive run prints a pairing link and waits for approval.
A noninteractive run prints the login command and skips listener startup.
Check forwarding with `docker compose logs -f stripe-cli`.

## 3. Public HTTPS webhook

Nginx already forwards HTTPS `POST /api/stripewebhooks` to the backend with:

- The original request body, path/query, and `Stripe-Signature` header.
- HTTPS forwarded scheme and sanitized forwarded client IP headers.
- No WebSocket upgrade headers on this route.
- A 64 KiB body limit matching the controller and a separate request allowance.

The controller verifies the signature against the raw body before processing.
On an isolated public test server with trusted TLS, register the exact URL
`https://YOUR-TEST-DOMAIN/api/stripewebhooks` as a Stripe test event destination.
Choose snapshot events (the controller expects `data.object`), use no redirects,
and select these five events:

```text
payment_intent.succeeded
payment_intent.payment_failed
payment_intent.canceled
charge.refunded
refund.updated
```

Save that destination's `whsec_...` signing secret in Infisical. Confirm the
event API version with the backend owner. A domain alone is insufficient: it
must reach the test server, with trusted TLS configured for nginx. The local
self-signed certificate is only for localhost; Stripe cannot deliver directly
to this computer's localhost address.
See [Stripe webhook setup](https://docs.stripe.com/webhooks).

## 4. Load and verify a reviewed test stack

After reviewing code and migrations, use `make` on the local/test stack. It
builds images and runs the existing `ef-update` job before API startup. Use a
disposable test database until schema integration is verified. Webhook receipt
tracking requires the `StripeProcessedEvents` table.

To refresh credentials only on an already built stack:

```sh
docker compose run --rm --no-deps stripe-secrets
# Run only if fetching succeeded:
docker compose restart api
```

Code changes require an API rebuild; Angular configuration changes require a
client rebuild. Existing containers keep their old settings until updated.

Verify without displaying secret values:

```sh
docker compose ps -a stripe-secrets
docker compose logs stripe-secrets
docker exec api sh -c 'for key in Stripe__SecretKey Stripe__WebhookSecret Stripe__PublishableKey; do if [ -s "/run/secrets/stripe/current/$key" ]; then echo "$key: present"; else echo "$key: empty or missing"; exit 1; fi; done'
```

When enabled, expect `Exited (0)` and `Stripe test settings prepared from
Infisical.` Disabled mode also exits successfully but logs that Stripe is
disabled and publishes empty files. File presence is not a payment test.

`make clean` preserves runtime volumes; `make fclean` removes them. The next
startup recreates settings from Infisical. Both preserve the external login
volume. Build-only CI needs no payment credentials and does not fetch secrets
or run payments. Disaster archives may still contain old local secrets and
must be treated as sensitive.

## 5. Frontend and payment tests

Use the `pk_test_...` publishable key from the same Stripe sandbox as the
Infisical API key. Angular loads it at runtime to initialize Stripe Elements.
Checkout creates an application order and calls `POST /api/payments/{orderId}/intent`.
Stripe.js confirms the PaymentIntent using the returned `clientSecret`.

After webhook setup, test in Stripe's sandbox and compare the payment status in
Stripe with the order status in SouqCraft:

| Scenario | Expected result |
| --- | --- |
| Intent creation/retry | Repeated requests for one unpaid order refer to the same intent. |
| Successful payment | Stripe succeeds and the application order becomes Paid. |
| Failed payment | A test decline produces the corresponding failure state. |
| Cancellation | An unconfirmed intent's cancellation updates the order through the webhook. |
| Full refund | Admin `POST /api/payments/{orderId}/refund` produces a refund and Refunded state; retry creates no second refund. |
| Refund update | `refund.updated` updates state correctly; pending is not complete. |
| Webhook signature | Missing/invalid signatures return `400` on a configured endpoint. |
| Duplicate delivery | Resending the same event has one stored receipt and no duplicate effects. |
| Reconciliation | Withhold delivery on an isolated test destination; the worker eventually converges order/payment state. |

Reconciliation runs every 15 minutes with an API key and scans up to 100 eligible
orders per pass. It does not verify webhook delivery or signatures. Generic
provider fixtures without application order metadata do not prove this flow.
Use [Stripe's current test-card reference](https://docs.stripe.com/testing).

Provider calls, migration integration, browser payments, and production
deployment are separate from configuration verification.

## 6. Configuration validation

The Infisical migration was checked with a backend Release build (zero warnings
or errors), Compose validation and mount/dependency assertions, shell syntax
checks, and isolated API configuration checks for loading, disabled overrides,
and rejection of missing, partial, or malformed credentials.

Run the fetch-job checks without credentials or Docker:

```sh
bash scripts/test-infisical-stripe.sh
```

These checks use a fake CLI to cover enabled and disabled modes, named-key
fetching, file permissions, live-key rejection, error redaction, and retention
of the previous generation on failure. They do not contact Infisical or Stripe.
Real Stripe retrieval and end-to-end payments remain pending credential
provisioning, public endpoint details, frontend integration, and payment tests.

## 7. Verified status on 2026-11-25

The DevOps wiring exists, but the full Stripe task is not complete or verified
through a real test payment. The following checks were read-only, except for
isolated disposable Bash test fixtures:

| Check | Observed result | What this proves |
| --- | --- | --- |
| Bash fetcher tests | Passed | Fake-CLI configuration behavior; does not test Stripe's API |
| Resolved Compose configuration | `STRIPE_ENABLED=false` | Stripe is currently disabled |
| Infisical `/stripe`, `dev` | Both `Stripe__SecretKey` and `Stripe__WebhookSecret` missing | Credentials are not provisioned at the expected location |
| Running `stripe-secrets` job | Exited successfully with a disabled-mode message | Exit code zero does not mean secrets were fetched |
| API-mounted Stripe files | Both files empty | The running API has no Stripe settings in the expected files |
| HTTPS POST with no signature | `503` | nginx reaches the controller, which rejects unconfigured webhooks; signature/body preservation is not established by this request |
| Running SQL Server schema | `StripeProcessedEvents` table present | Receipt storage exists; this does not verify deduplication or all migration behavior |
| Angular checkout | Mock card step; Pay button has no payment handler | Website payment confirmation remains unimplemented |
| Automated .NET payment tests | No test project found | PaymentIntent, refund, receipt, and reconciliation behavior has no automated business-test evidence in this checkout |

No Stripe API calls, test charges/refunds, signed event deliveries, or production
deployments were performed during this audit. Application configuration was not
enabled or changed.

## 8. How to finish the tests

1. Create the test event destination for the reviewed public HTTPS test server
   and select the five events listed above. For localhost, use a Stripe CLI
   listener instead; it supplies its own signing secret. Save the test API key
   and the correct destination/listener secret directly in Infisical `/stripe`.
   Add the publishable key from that same sandbox as `Stripe__PublishableKey`.
2. Review the payment PRs and schema changes, compile the backend, and use an
   isolated test database. Add `STRIPE_ENABLED=true` to `.env`, then build/start
   the reviewed test stack and verify successful retrieval and nonempty API
   files. An already running API must load the new settings at process startup.
3. Add a .NET payment test project, for example `backend/PaymentTests/`.
   Use a fake `IStripePaymentGateway` for deterministic service tests and an
   isolated SQL Server database for transaction/unique-receipt behavior. Do
   not rely on an in-memory database to establish SQL transaction correctness.
4. Test the API/controller boundary: buyer ownership, unauthenticated access,
   admin-only refunds, missing/invalid signatures, a signed body changed after
   signing, duplicate event delivery, and each supported event type. Verify
   application order state and receipt count, not only HTTP success codes.
5. Test service state transitions and reconciliation directly with controlled
   gateway responses. Also verify the running background worker on the test
   stack: withhold an event, complete a test payment/refund, and observe state
   convergence after its scheduled scan. This requires configured credentials.
6. Implement Angular Stripe Elements and its Pay handler as described above.
   Run separate test orders for success, decline, cancellation, and refund.
   Retry PaymentIntent creation and event delivery to verify idempotency, and
   compare Stripe test-mode state with this application's orders and receipts.

Backend/provider tests can start before the frontend is complete, using Stripe
test PaymentMethods with application-created intents. Website end-to-end tests
require the real frontend integration. Generic `stripe trigger` fixtures alone
do not demonstrate this application's order/payment flow.

Keep deterministic offline tests in normal CI. Run tests that access Stripe
only as a separate test/sandbox suite using securely supplied credentials and
an isolated database. Never put backend credentials in test source files or
frontend bundles. Record each scenario's expected result, actual order state,
event receipt, and pass/fail status before calling payment testing complete.

## Safe Stripe idempotency-key migration (December 2026)

The retry-key rollout requires the `AddStripeRetryMarkers` migration **before**
the revised API is started. Do not update existing `PaymentKeyVersion = NULL`
rows to 2 automatically: there may be a provider-created v1 intent whose ID
was never saved to SQL.

- **New checkouts** set `PaymentKeyVersion = 2`. Their first payment attempt
  saves `PaymentAttemptStartedAtUtc` before calling Stripe, then uses a key
  containing the persisted checkout GUID. Attempts with no saved PaymentIntent
  after **23 hours** refuse another automatic create: inspect Stripe and the
  order before deciding whether to retry or start a fresh checkout.
- **Old checkouts** with an already saved `PaymentIntentId` still retrieve
  that exact intent. Old checkouts *without* a saved intent are deliberately
  blocked until manually reconciled; this is preferable to creating an
  unintended second PaymentIntent under a new key. A genuinely unattempted
  checkout can be replaced with a new checkout ID after validating the order
  and restoring/canceling the old reservation as appropriate.
- **New Stripe intents** carry `checkout_id` metadata. Webhooks can attach
  an otherwise unknown intent only when both the order ID *and* checkout GUID
  match SQL. Existing intents without checkout metadata are accepted only if
  SQL already links that exact PaymentIntent ID.
- **Refunds** from new intents use an idempotency key anchored to Stripe's
  PaymentIntent ID, not a database-local order ID. Refunds for legacy intents
  retain the old key and identical Stripe request parameters so an in-flight
  keyed retry stays compatible. The response is checked for the expected
  PaymentIntent ID and partial-refund amount. A mismatch is not credited to
  the new order. Ambiguous old refunds require manual review.
- **Seller partial refunds** save their start timestamp before contacting
  Stripe and refuse automated retries after 23 hours. Full refunds do the
  same unless Stripe already confirms the entire payment was refunded.
  Neither path can guarantee cross-system atomicity; investigate outstanding
  refunds before retrying an old request manually.

### Sandbox verification before merge

1. Apply the new migration to a disposable SQL Server database.
2. Create a fresh checkout and call `POST /api/payments/{id}/intent` twice;
   verify one Stripe PaymentIntent and the same client secret.
3. Simulate Stripe success followed by a lost DB write; retry inside 23 hours
   and verify no second intent. Artificially age the marker beyond 23 hours
   and verify the API refuses an automatic new creation.
4. Load a pre-migration order with no `PaymentIntentId`: verify an explicit
   conflict, not a new Stripe operation. Load one linked to an old Stripe
   intent: retrieval remains possible.
5. Deliver valid test webhooks for the same checkout and for a different
   checkout with a reused order ID. Only the matching checkout can be changed.
6. Use two disposable databases sharing one Stripe **test** account with
   reused order and seller-order numbers: create new intents, refund each seller
   once, and verify no cross-database idempotency response collision.
7. Simulate a refund succeeding at Stripe while the SQL update fails; repeat
   inside the safe window and verify no second refund or stock restoration.
   Verify a mismatched legacy refund cannot restore another order's stock.
8. Exercise Stripe-disabled mode and the PR #199 → #200 → #201 configuration
   sequence. Keep tests and provider credentials isolated from real payments.

Build-only CI does **not** verify any of the provider/SQL race scenarios above.
