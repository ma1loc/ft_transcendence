# 05 — Secrets, Data Protection, Google, Stripe, and admin startup

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [HTTPS](04-https-and-networking.md) · Next: [CI](06-ci-and-collaboration.md)

## Presentation message

“I moved deployment and integration credentials into a defined secret-fetching flow. The backend receives runtime files, while the login material used to retrieve them stays with the CLI services.”

Key evidence: `c4bfb7a7` for persistent/encrypted Data Protection keys; `aedecbc4` and `71ea42e6` for Google integration; `649b6e6d` and merge `3d5e91aa` for admin bootstrap; `61eb421f` and `1d0212d3` for Infisical and Stripe.

## Trace a secret from source to consumer

| Source folder | Fetched names | Runtime consumer |
| --- | --- | --- |
| `/passwords` | `DB_SA_PASSWORD`, `ADMIN_PASSWORD` | Host secret files mounted into SQL/API/migration/backup services as needed |
| `/TLS-certificate` | `dev.crt`, `dev.key` | Nginx certificate directory |
| `/dataprotection-certificate` | `certificate.pem`, `private.pem` | API's Data Protection certificate/key mounts |
| `/google-auth` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FRONTEND_AUTH_CALLBACK_URL` | Google runtime volume and ASP.NET configuration adapter |
| `/stripe` | `Stripe__SecretKey`, `Stripe__WebhookSecret`, `Stripe__PublishableKey` | Stripe runtime volume and ASP.NET configuration adapter |

These paths are defaults; the environment templates configure them. The `dev`/`prod` Infisical environment selects different configured values. No credential values are reproduced in this presentation.

## Core fetcher: validate before publishing

[infisical-core-secrets.sh](../../scripts/infisical-core-secrets.sh) runs on the host and uses the Compose CLI tool service:

1. Check required tools: Docker, `jq`, OpenSSL, and `flock`.
2. Resolve Compose configuration as JSON rather than executing `.env`.
3. Lock `secrets/.sync.lock` to serialize local fetches.
4. Fetch all six files into a private staging directory.
5. Reject missing/empty values and multiline passwords.
6. Parse both certificate pairs and compare their public keys.
7. Publish only after the complete set validates; reuse unchanged files and normalize modes.

A fetch or validation failure preserves existing runtime files. Publication uses individual file replacements after validation; it is not an atomic directory-wide switch for the entire core set. This fetcher reads existing Infisical values and does not create or rotate provider secrets.

The host secret directories are `700`; individual runtime files are `444` to permit the required non-root container readers. Directory traversal controls ordinary host-user access. Compose-mounted file visibility and Docker administrator access remain relevant. A read-only mount limits writes; it does not encrypt file contents.

## Google and Stripe generation publication

[infisical-google.sh](../../scripts/infisical-google.sh) provides login and fetch modes. A fetch writes a complete new generation, then replaces a `current` symlink. [infisical-stripe.sh](../../scripts/infisical-stripe.sh) uses the same generation pattern. Failed retrieval leaves the previous generation selected.

The API mounts only the runtime secret volumes, read-only. The separate external `souqcraft-infisical-auth` volume is mounted by CLI services, not the API. Compose requires both secret jobs to finish before starting the API.

The Google adapter reads the three selected files into `Authentication:Google:*` and `Frontend:AuthCallbackUrl`. If a configured file set is empty or missing, startup fails. When no secret path is configured outside this Compose setup, the adapter leaves existing configuration unchanged.

The Stripe fetcher accepts **test API and publishable keys only** and checks the webhook signing-secret format. Enabled mode rejects incomplete, live, empty, or multiline settings. Disabled mode makes no Stripe retrieval calls and publishes three empty files. The backend adapter accepts that complete empty set as disabled, otherwise validates all three settings.

The Stripe listener's signing secret must correspond to the configured webhook verification secret. The current startup helper checks CLI authorization but does not synchronize that secret automatically.

## Data Protection: two distinct pieces to preserve

ASP.NET Core protects authentication cookies and other tokens using a generated key ring. The `api-dataprotection` volume stores that ring at `/home/app/.aspnet/DataProtection-Keys`. The runtime Dockerfile creates that directory with ownership for the application user.

`Program.cs` loads the mounted PEM certificate/private-key pair and calls `ProtectKeysWithCertificate`. This encrypts newly persisted Data Protection key material. It does not encrypt SQL Server, uploaded image files, or the whole Docker volume.

The certificate pair and key-ring XML files have different roles. Keeping only the certificate does not reconstruct lost key-ring keys. Keeping only encrypted keys without their decrypting private key also loses access. `make fclean` removes the managed key-ring volume; the disaster archive currently copies the certificate pair but does not export the key-ring volume.

## Identity integration details I can explain

**Google verified email:** `71ea42e6` corrects the claim mapping and lookup to `google:email_verified` / `email_verified`. It is a focused integration contribution to the team's Google controller, not evidence of writing the complete authentication system.

**Admin bootstrap:** `649b6e6d` introduced the historical `OwnerAdminSeed` and secret/configuration wiring. The current application uses [AdminAccountSeeder](../../backend/API/Services/AdminAccountSeeder.cs), developed further by teammates and present in your merge-resolution evidence. It bootstraps only when no active admin exists, reads an absolute mounted password path, rejects an existing account with that email, creates the user, and assigns `User` plus `Admin` roles with rollback handling. Roles are created before seeding in `Program.cs`.

**API keys:** `f5e1a7ad` registered the API-key scheme and temporarily applied it at the product controller level. Current controller access has evolved: public product reads remain available, protected writes use the signed-in user, and integration endpoints use their configured authentication. Explain the historical diff and current routing separately.

## Verification and references

Both existing secret regression scripts passed during this review. They use synthetic providers and temporary files, not the live Infisical account. They cover validation, failure preservation, permissions, redaction, and disabled Stripe behavior; they do not prove live provider access or successful payment/OAuth flows.

Read [infrastructure secret guide](../INFISICAL_INFRASTRUCTURE_SECRETS.md), [Data Protection guide](../data-protection-setup.md), [Stripe test setup](../services/STRIPE_TEST_SETUP.md). Per-file references: [Infrastructure](13-files-infrastructure.md), [Backend](14-files-backend.md), [Removed predecessor files](17-files-history.md).
