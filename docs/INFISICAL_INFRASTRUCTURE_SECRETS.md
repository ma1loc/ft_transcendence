# Fetch infrastructure secrets from Infisical

Infisical stores the values. Bash fetches them into the project root's ignored
`secrets/` directory, and existing Docker mounts provide them to the app.
The runtime fetcher never generates passwords/certificates, creates folders in
Infisical, or uploads/updates remote values.

The default project is `souqCraft`, environment `dev`:

| Infisical folder | Entry name | Local runtime file |
| --- | --- | --- |
| `/passwords` | `DB_SA_PASSWORD` | `secrets/db_sa_password` |
| `/passwords` | `ADMIN_PASSWORD` | `secrets/admin_password` |
| `/TLS-certificate` | `dev.crt` | `secrets/certs/dev.crt` |
| `/TLS-certificate` | `dev.key` | `secrets/certs/dev.key` |
| `/dataprotection-certificate` | `certificate.pem` | `secrets/dataprotection/certificate.pem` |
| `/dataprotection-certificate` | `private.pem` | `secrets/dataprotection/private.pem` |

Store certificates and private keys as their original multiline PEM values.
Folder and entry names are case-sensitive. Override folder identifiers in
`.env` if needed:

```dotenv
INFISICAL_PASSWORDS_PATH=/passwords
INFISICAL_TLS_PATH=/TLS-certificate
INFISICAL_DP_PATH=/dataprotection-certificate
```

The six values must already exist. The earlier migration saved certificate
values under `/passwords` as `DP_CERTIFICATE`, `DP_PRIVATE_KEY`,
`HTTPS_CERTIFICATE`, and `HTTPS_PRIVATE_KEY`; copy those existing values into
the folders/entry names above in Infisical if the new folders are still empty.
Do not replace the Data Protection key with a newly generated key.

## Startup

Requirements: Docker/Compose, Make, Bash, jq, OpenSSL, and flock (util-linux).
No Python or host Infisical CLI installation is needed.

```sh
make secrets  # Fetch local files without starting the app or running migrations.
make up       # Fetch, then build/start the local stack, including its EF job.
```

Make runs `scripts/infisical-core-secrets.sh`. It checks the saved
Infisical login first, prompting if needed. The pinned CLI runs through the
`infisical-core` tools service and only needs read access to the three folders.

The empty `secrets/.sync.lock` file lets `flock` serialize core fetches so two
processes cannot update the same runtime files at once. The operating system
releases the lock when the holding processes exit; the file remains for reuse.
Leave it in place. See the [script and secret-handling guide](../scripts/README.md)
for the full explanation and every script's purpose.

The script fetches the six named values into a private staging directory,
checks for empty values, and uses OpenSSL to validate both certificate/private
key pairs. It publishes local files only after the complete set validates.
Missing values, denied access, and network errors stop startup and leave
existing runtime files intact. Local files matching the fetched bytes are reused.
Secret values and provider error details are never printed.

Local directories use mode `700`; published files use `444` so the non-root
API and SQL Server containers can read their direct Compose mounts. The API
receives its passwords and Data Protection pair, database jobs receive only the
database password, and nginx receives only the TLS pair. Application services
never receive the Infisical login volume. Git and Docker builds exclude local
secrets. Docker administrators can still access these files.

Changing a stored password does not update an existing SQL Server login or
admin account. Changing the Data Protection pair can make existing XML keys
unreadable. Coordinate rotations separately. The .NET XML key ring remains in
`api-dataprotection`; it is separate from its protecting certificate/private key.
Already running services may require recreation/reload to use changed files.

## Checks and CI

```sh
bash scripts/test-infisical-core-secrets.sh
bash scripts/test-infisical-stripe.sh
docker compose --profile tools config --quiet
make -n up
```

The Bash tests use fake CLI responses and disposable certificates to verify
folder mapping, file restoration/reuse, permissions, missing/empty entries,
pair validation, error redaction, and preservation of existing runtime files.
They do not access real credentials or write to Infisical.

Build-only CI uses `scripts/prepare-ci-secrets.sh` to create disposable fixtures
for Compose image builds. It requires `CI=true` and a fresh checkout without
`secrets/`; normal startup never calls it.
