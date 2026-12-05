# Feature testing guide — SouqCraft / Role E

Use this guide to demonstrate the DevOps and application features covered by
Role E: startup, HTTPS, secrets, backups, disaster recovery (DR), image uploads,
health checks, authentication integration, rate limiting, and CI. Shared team
features are included where they connect to this work.

These are test instructions and expected results, not a record of tests already
passed. Run commands from the repository root in Bash. Record actual results in
the checklist at the end.

Quick links: [health](#4-health-checks-and-dependency-failures),
[backup](#5-manual-database-backup-and-freshness),
[restore](#7-database-restore-prove-data-returns),
[disaster recovery](#8-disaster-backup-and-recovery-on-another-machine),
[product images](#9-product-images-create-read-reorder-replace-and-persist),
[avatars](#10-avatar-upload-replacement-and-deletion),
[results checklist](#18-record-results-and-finish).

## 1. Prepare a test environment

Requirements: Docker with Compose, Make, Bash, Git, curl, jq, and OpenSSL.
Infisical access is required for normal startup. For uploads, prepare two real
PNG files smaller than 5 MiB each.

Use a disposable local stack for restore, failure, and configuration tests.
`make restore` replaces the configured database. DR also replaces `.env` and
local secret files. Stopping Redis or SQL Server interrupts application requests.
Avoid `make fclean`, `make re`, and `make prune` during persistence tests because
they remove data; `make prune` affects the entire Docker daemon.

```bash
# Preserve an existing .env; creates it from the development template if absent.
make env
make up
docker compose ps -a
docker compose logs --tail=40 google-secrets stripe-secrets ef-update api nginx

FEATURE_ORIGIN='https://localhost:8443'
FEATURE_HTTP_ORIGIN='http://localhost:8081'
FEATURE_CA="$PWD/secrets/certs/dev.crt"
FEATURE_TEST_DIR=$(mktemp -d /tmp/souqcraft-feature-test.XXXXXX)

feature_api() {
  curl --silent --show-error --cacert "$FEATURE_CA" \
    --cookie "$FEATURE_TEST_DIR/cookies.txt" \
    --cookie-jar "$FEATURE_TEST_DIR/cookies.txt" "$@"
}
```

Adjust origins for the ports in your `.env`; production defaults are 80/443.
Use a hostname covered by the certificate. For a publicly trusted deployment,
use its CA instead of the local certificate. The examples retain TLS verification.

The development template enables Stripe. If Stripe test credentials are not
prepared, set `STRIPE_ENABLED=false` in `.env` before `make up`. Google settings
are still required by the Compose fetch job. When Stripe is enabled locally,
startup may request Stripe CLI login; see section 14.

`make dev` and `make prod` select and start an environment, but overwrite `.env`
from their respective templates. They do not create separate data volumes.

## 2. Docker startup, migrations, and frontend delivery

1. Run the startup commands above.
2. Wait for SQL Server, Redis, API, and nginx to report healthy.
3. Confirm `google-secrets`, `stripe-secrets`, `ef-update`, and `client` exited
   with code 0. They are one-time jobs; an exited client is expected.
4. Open `https://localhost:8443/`, then directly load and refresh `/shop`.
5. Run:

```bash
docker compose config --quiet
curl --silent --show-error --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/api/products?pageSize=1" -w '\nHTTP %{http_code}\n'
docker compose exec redis redis-cli ping
```

**Pass:** Compose configuration validates, Angular loads on both routes,
products return `200` with pagination JSON, Redis returns `PONG`, and migration
logs show no error. Check logs when a required job exits nonzero; an API
container merely being present does not establish a successful deployment.

For a restart check, run `make down`, then `make up` and verify previously
created test data remains. `make down` preserves volumes.

References: [containers](role-e-devops/02-containers-and-startup.md),
[migrations](services/EF_UPDATE_SERVICE.md).

## 3. HTTPS, reverse proxy, and network isolation

```bash
curl --silent --show-error -I "$FEATURE_HTTP_ORIGIN/shop"
curl --silent --show-error --cacert "$FEATURE_CA" -I "$FEATURE_ORIGIN/"
curl --silent --show-error --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/health" -w '\nHTTP %{http_code}\n'
docker compose ps
```

**Pass:** HTTP returns `301` with a `Location` pointing to the same path on the
configured HTTPS port. HTTPS serves the frontend and `/health` reaches the API.
Compose publishes nginx's ports; SQL Server, Redis, and the API have no host
port mappings in the checked-in configuration. An exposed container port alone
is not a published host port.

Open the browser's certificate viewer and confirm the expected certificate is
served. A browser trust warning can occur until the local development CA or
certificate is trusted.

Reference: [HTTPS and networking](role-e-devops/04-https-and-networking.md).

## 4. Health checks and dependency failures

### Normal readiness and public JSON status

```bash
curl --silent --show-error --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/health" -w '\nHTTP %{http_code}\n'
curl --silent --show-error --cacert "$FEATURE_CA" -D - \
  "$FEATURE_ORIGIN/health/status"
```

**Pass:** `/health` returns `200` and `Healthy` when SQL Server and Redis work.
`/health/status` contains `status`, `checkedAt`, `services`, and `backups`, with
no connection strings, passwords, or exception details. Its headers disable
caching.

Before the first successful backup, status can legitimately be `degraded`
with HTTP `503` and `backups.state: "missing"`, while `/health` remains `200`.
After section 5, expect all four services (`sqlserver`, `redis`, `backups`,
`api`) to be `healthy`, backup state `recent`, and HTTP `200`.

### Redis failure and recovery — disposable stack only

```bash
docker compose stop redis
curl --silent --show-error --cacert "$FEATURE_CA" --max-time 30 \
  "$FEATURE_ORIGIN/health" -w '\nHTTP %{http_code}\n'
curl --silent --show-error --cacert "$FEATURE_CA" --max-time 30 \
  "$FEATURE_ORIGIN/health/status" -w '\nHTTP %{http_code}\n'

# Always restart the dependency, including after a failed assertion.
docker compose start redis
```

**Pass:** after the dependency check detects failure, readiness returns `503`;
JSON status is `unhealthy` with `services.redis: "unhealthy"`. The API can
still report itself healthy because it handled the status request. After
Redis reconnects, both endpoints recover to their previous state.

Repeat separately with `docker compose stop mssql` and `docker compose start
mssql`; expect `services.sqlserver: "unhealthy"` during the outage. Allow time
for connection timeouts and reconnection. A curl timeout or proxy `502` is not
a passing dependency-status response: inspect API/nginx logs first.

There is currently no frontend `/status` page and no `/health/live` endpoint.
Test the implemented `/health/status` JSON directly.

Reference: [health checks and response fields](health-checks-and-status.md).

## 5. Manual database backup and freshness

```bash
make backup
docker compose exec backup bash -ec '
  find /var/opt/mssql/backup -maxdepth 1 -type f \
    -name "${DB_NAME}_*.bak" -printf "%f %s bytes\n" | sort
  cat "$BACKUP_STATUS_FILE"
'
curl --silent --show-error --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/health/status" -w '\nHTTP %{http_code}\n'
```

**Pass:** the command exits 0 and prints `Backup saved:`. A new nonempty
timestamped `.bak` exists, and the status marker contains a recent UTC time.
JSON status reports `backups.state: "recent"` and a matching
`lastSuccessfulAt`. Default freshness is 26 hours.

The backup uses `COPY_ONLY, CHECKSUM`. A successful backup and recent timestamp
do not prove restorability; run section 7 to establish that separately.

### Failed backup must preserve the success marker

Run this after a successful backup. Stop the scheduler to prevent an unrelated
scheduled run from changing the marker during the comparison.

```bash
docker compose stop backup
docker compose run --rm -T --no-deps --entrypoint /bin/sh backup \
  -c 'cat "$BACKUP_STATUS_FILE"' > "$FEATURE_TEST_DIR/backup-before.txt"

# Intentionally invalid database login: expect a nonzero exit status.
docker compose run --rm --no-deps -e DB_USER=feature_test_invalid_login \
  --entrypoint /usr/local/bin/backup.sh backup

docker compose run --rm -T --no-deps --entrypoint /bin/sh backup \
  -c 'cat "$BACKUP_STATUS_FILE"' > "$FEATURE_TEST_DIR/backup-after.txt"
cmp "$FEATURE_TEST_DIR/backup-before.txt" "$FEATURE_TEST_DIR/backup-after.txt"
docker compose start backup
```

**Pass:** the failed run does not print `Backup saved:`, returns nonzero, and
`cmp` succeeds with no output. Do not use `set -e` around the intentionally
failing command without handling its result and restarting the scheduler.

## 6. Scheduled backups, retention, and stale status

### Cron schedule

```bash
docker compose exec backup cat /etc/cron.d/database-backup
docker compose exec backup date
docker compose logs --tail=50 backup
```

**Pass:** the generated cron file contains the configured `BACKUP_SCHEDULE`
(development template: `0 4 * * *`) and the backup script command. Cron uses
the container's clock, which need not match the browser or host timezone.
An actual scheduled run must produce a new backup and update freshness.

For a short test without editing `.env`, pause the ordinary scheduler and
start a temporary one-minute scheduler:

```bash
docker compose stop backup
docker compose run -d --no-deps --name souqcraft-backup-cron-test \
  -e BACKUP_SCHEDULE='* * * * *' backup
```

After the next minute boundary and backup completion, inspect:

```bash
docker logs souqcraft-backup-cron-test
curl --silent --show-error --cacert "$FEATURE_CA" "$FEATURE_ORIGIN/health/status"
docker stop souqcraft-backup-cron-test
docker rm souqcraft-backup-cron-test
docker compose start backup
```

**Pass:** logs show a scheduled successful backup and `lastSuccessfulAt`
advances. Always remove the temporary scheduler so it does not keep running.

### Retention

On a disposable stack, place a clearly named dummy file matching
`${DB_NAME}_feature_test_old.bak` in `/var/opt/mssql/backup`, and use `touch -d`
to age it beyond `BACKUP_RETENTION_DAYS`. Place a recent matching dummy and an
old nonmatching file beside it. Run `make backup`.

**Pass:** the old matching dummy is deleted; the recent matching dummy and
nonmatching file remain. Remove your remaining dummy files afterward. Retention
uses filesystem modification time, not the date text in the filename, and
runs only after successful backup execution. Never age a real backup to test
deletion.

### Stale backup metadata — disposable stack only

```bash
docker compose stop backup
docker compose run --rm --no-deps --entrypoint /bin/bash backup -ec \
  'date -u -d "10 years ago" +%Y-%m-%dT%H:%M:%SZ > "$BACKUP_STATUS_FILE"'
curl --silent --show-error --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/health/status" -w '\nHTTP %{http_code}\n'
curl --silent --show-error --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/health" -w '\nHTTP %{http_code}\n'

# Replace the synthetic marker with a real successful backup.
make backup
docker compose start backup
```

**Pass:** with the default freshness window, status becomes `degraded`, HTTP
`503`, and state `stale`; readiness stays `200` while dependencies work. After
the real backup, status becomes healthy again. Similarly, invalid text must
produce `invalid`, a future date `future_timestamp`, and an absent marker
`missing`. All degrade status without changing readiness.

Reference for sections 5–8: [database backups and recovery](DEVOPS_DATABASE_BACKUPS.md).

## 7. Database restore: prove data returns

This test overwrites the configured database. Use a disposable stack and keep
the test quiet: do not create other backups between the marked backup and
restore. `make restore` selects the newest matching filename.

Define a SQL helper that reads the mounted password without printing it:

```bash
feature_sql() {
  docker compose exec -T mssql bash -ec '
    export SQLCMDPASSWORD="$(cat "$DB_SA_PASSWORD_FILE")"
    exec /opt/mssql-tools18/bin/sqlcmd -S localhost -U "$DB_USER" \
      -d "$DB_NAME" -C -b -Q "$1"
  ' bash "$1"
}

docker compose stop backup
feature_sql "CREATE TABLE dbo.FeatureBackupProbe (Label nvarchar(40) NOT NULL);
INSERT INTO dbo.FeatureBackupProbe VALUES (N'before_backup');"
make backup

feature_sql "INSERT INTO dbo.FeatureBackupProbe VALUES (N'after_backup');
SELECT Label FROM dbo.FeatureBackupProbe ORDER BY Label;"

make restore
feature_sql "SELECT Label FROM dbo.FeatureBackupProbe ORDER BY Label;"
curl --silent --show-error --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/health" -w '\nHTTP %{http_code}\n'
```

**Pass:** before restore, SQL shows both rows. After restore, only
`before_backup` remains; logs show `Restored ...`, the API and scheduler
restart, and readiness returns `200`. The restore script runs
`RESTORE VERIFYONLY ... WITH CHECKSUM` before replacing the database, and puts
it back into multi-user mode.

Stop if `FeatureBackupProbe` already exists; inspect or choose a different
test table instead of deleting an unknown table. After success, remove only
the test table:

```bash
feature_sql 'DROP TABLE dbo.FeatureBackupProbe;'
```

If `make restore` fails after stopping services, inspect its error and then
run `docker compose start api backup` once the database is ready. The Make
target does not automatically restart services after a failed restore command.

Restore affects SQL data. It does not roll back Redis state, uploaded files,
or the Data Protection key ring. Do not use cached product responses as the
only proof that database contents were restored.

## 8. Disaster backup and recovery on another machine

### Create and inspect the portable archive

On the disposable source stack, define `feature_sql` from section 7 and create
a known marker before taking the archive. Stop if this table already exists;
choose a new test table name instead of overwriting an unknown table.

```bash
feature_sql "CREATE TABLE dbo.FeatureDisasterProbe (Label nvarchar(40) NOT NULL);
INSERT INTO dbo.FeatureDisasterProbe VALUES (N'archived_dr_marker');"
make disaster-backup DISASTER_BACKUP_DIR=/tmp/souqcraft-dr-test
FEATURE_ARCHIVE=$(find /tmp/souqcraft-dr-test -maxdepth 1 -type f \
  -name 'disaster_*.tar.gz' | sort | tail -n 1)
test -n "$FEATURE_ARCHIVE"
tar -tzf "$FEATURE_ARCHIVE"
stat -c '%a %n' "$FEATURE_ARCHIVE"
```

**Pass:** the command creates a fresh SQL backup and a `.tar.gz` containing
one `.bak`, `.env`, `source-commit.txt`, and `secrets/`. Archive permissions
are `600`. List contents without printing secret files: the archive contains
database/admin passwords and certificate private keys.

### Recover on a disposable replacement host

1. Use a separate VM or Docker daemon. A second checkout using the same daemon
   can collide with fixed container names, ports, and external volumes.
2. Transfer the archive securely and obtain the source commit recorded in
   `source-commit.txt`. Check out that exact commit on the replacement host.
   The archive records `HEAD`; it does not package uncommitted source changes.
3. Install the prerequisites, copy the archive into a private directory such
   as `/tmp/souqcraft-dr-test`, and ensure it is the only candidate archive.
   Restore selects the newest filename; it has no interactive file picker.
4. Arrange access to the same Infisical environment and compatible secrets.
   The final `make up` fetches secrets and needs provider access. The saved
   Infisical login is not included in the archive; a new host may need login.
5. On the replacement host run, from the source root:

```bash
make disaster-restore DISASTER_BACKUP_DIR=/tmp/souqcraft-dr-test
make ps
curl --silent --show-error --cacert secrets/certs/dev.crt \
  https://localhost:8443/health -w '\nHTTP %{http_code}\n'
```

6. Adjust the URL for the restored `.env`. Define `feature_sql` from section 7
   in the replacement shell and run
   `feature_sql 'SELECT Label FROM dbo.FeatureDisasterProbe;'`. Expect
   `archived_dr_marker`. Check frontend access and a fresh login. Run
   `make backup` to establish fresh backup metadata on the new host. After
   verification, drop only this test table on both source and replacement
   using `feature_sql 'DROP TABLE dbo.FeatureDisasterProbe;'`.

**Pass:** recovery completes, the archived data is present, required jobs exit
0, services become healthy, and the app permits a fresh login.

On disposable recovery hosts, also verify these refusal cases:

| Case | Expected result |
| --- | --- |
| No archive in the chosen directory | Nonzero exit with instructions to copy an archive |
| Source `HEAD` differs from the recorded commit | Nonzero exit asking for the matching commit, before runtime files are copied |
| Existing local database password file differs from the archive | Nonzero exit asking for a fresh checkout, before runtime files are copied |

**Recovery limits:** this archive does not export the `image-uploads`,
`api-dataprotection`, or Redis volumes, Google/Stripe runtime volumes, or the
Infisical login volume. Image metadata can return from SQL while image bytes
remain missing. Existing login cookies may become invalid without the original
key ring, even when the encryption certificate is present. Google/Stripe runtime
settings must be fetched again. Test restoration of any separately exported
volumes before claiming full application recovery. Use only trusted archives;
the current scripts do not authenticate or encrypt them.

## 9. Product images: create, read, reorder, replace, and persist

The steps below create a dedicated user and product. Keep this Bash session
open through section 11. Use the disposable test account rather than an account
whose avatar or products you need to keep.

```bash
FEATURE_FIRST='/absolute/path/to/first.png'
FEATURE_SECOND='/absolute/path/to/second.png'
FEATURE_EMAIL="feature-check-$(date +%s)-$$@example.com"
FEATURE_PASSWORD='LocalFeatureCheck!42'

jq -n --arg email "$FEATURE_EMAIL" --arg password "$FEATURE_PASSWORD" \
  '{firstName:"Feature",lastName:"Check",email:$email,password:$password}' \
  > "$FEATURE_TEST_DIR/register.json"
feature_api --fail-with-body -X POST "$FEATURE_ORIGIN/api/account/register" \
  -H 'Content-Type: application/json' \
  --data-binary "@$FEATURE_TEST_DIR/register.json" -w '\nHTTP %{http_code}\n'

jq -n --arg email "$FEATURE_EMAIL" --arg password "$FEATURE_PASSWORD" \
  '{email:$email,password:$password}' > "$FEATURE_TEST_DIR/login.json"
feature_api --fail-with-body -X POST "$FEATURE_ORIGIN/api/login?useCookies=true" \
  -H 'Content-Type: application/json' \
  --data-binary "@$FEATURE_TEST_DIR/login.json" -w '\nHTTP %{http_code}\n'

feature_product() {
  feature_api "$@" \
    -F 'Name=Feature check bowl' -F 'Description=Temporary testing product' \
    -F 'Price=25.00' -F 'Type=Pottery' -F 'Brand=FeatureCheck' \
    -F 'QuantityInStock=10'
}

feature_product --fail-with-body "$FEATURE_ORIGIN/api/products" \
  -F "Images=@${FEATURE_FIRST};type=image/png" \
  -F "Images=@${FEATURE_SECOND};type=image/png" \
  -o "$FEATURE_TEST_DIR/product.json" -w 'HTTP %{http_code}\n'
jq -e '.images | length == 2' "$FEATURE_TEST_DIR/product.json"
FEATURE_PRODUCT_ID=$(jq -er '.id' "$FEATURE_TEST_DIR/product.json")
FEATURE_IMAGE_ONE=$(jq -er '.images[0].id' "$FEATURE_TEST_DIR/product.json")
FEATURE_IMAGE_TWO=$(jq -er '.images[1].id' "$FEATURE_TEST_DIR/product.json")
FEATURE_IMAGE_URL=$(jq -er '.images[0].url' "$FEATURE_TEST_DIR/product.json")

# Download without a cookie: uploaded image reads are public.
curl --silent --show-error --fail-with-body --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN$FEATURE_IMAGE_URL" -o "$FEATURE_TEST_DIR/download.png"
cmp "$FEATURE_FIRST" "$FEATURE_TEST_DIR/download.png"

feature_product --fail-with-body -X PUT \
  "$FEATURE_ORIGIN/api/products/$FEATURE_PRODUCT_ID" \
  -F "ImageOrder=$FEATURE_IMAGE_TWO" -F "ImageOrder=$FEATURE_IMAGE_ONE" \
  -o "$FEATURE_TEST_DIR/reordered.json" -w 'HTTP %{http_code}\n'
jq -e --argjson first "$FEATURE_IMAGE_TWO" --argjson second "$FEATURE_IMAGE_ONE" \
  '.images | map(.id) == [$first,$second]' "$FEATURE_TEST_DIR/reordered.json"
```

**Pass:** registration/login return `200`, product creation `201`, download
`200`, and reorder `200`. jq prints `true`, and `cmp` succeeds silently.
GET the product again and verify image order persisted with sort orders `0,1`.

To test replacement, PUT the full product fields using `feature_product`, set
`RemoveImageIds` to the first image ID, `ImageOrder` to the retained second ID,
and add a new `Images` file. Expect two images: retained first, new upload
second. The removed image URL must return `404` on a fresh curl request.
`ImageOrder` contains retained image IDs; new files are appended.

Recreate the API without deleting volumes:

```bash
docker compose up -d --no-deps --force-recreate api
```

Wait for readiness, then fetch the product and its current images again.
**Pass:** metadata and file bytes survive container replacement. Browser cache
alone is not evidence of persistent storage.

Full copyable replacement and cleanup requests:
[image upload walkthrough](image-upload-testing.md).

## 10. Avatar upload, replacement, and deletion

Use the authenticated helper and files from section 9:

```bash
feature_api --fail-with-body -X PUT "$FEATURE_ORIGIN/api/account/avatar" \
  -F "Image=@${FEATURE_FIRST};type=image/png" \
  -o "$FEATURE_TEST_DIR/avatar-one.json" -w 'HTTP %{http_code}\n'
FEATURE_OLD_AVATAR_URL=$(jq -er '.url' "$FEATURE_TEST_DIR/avatar-one.json")

feature_api --fail-with-body -X PUT "$FEATURE_ORIGIN/api/account/avatar" \
  -F "Image=@${FEATURE_SECOND};type=image/png" \
  -o "$FEATURE_TEST_DIR/avatar-two.json" -w 'HTTP %{http_code}\n'
FEATURE_AVATAR_URL=$(jq -er '.url' "$FEATURE_TEST_DIR/avatar-two.json")
feature_api --fail-with-body "$FEATURE_ORIGIN/api/account/user-info" \
  -o "$FEATURE_TEST_DIR/user.json"
jq -e --arg url "$FEATURE_AVATAR_URL" '.avatar.url == $url' "$FEATURE_TEST_DIR/user.json"
feature_api "$FEATURE_ORIGIN$FEATURE_OLD_AVATAR_URL" \
  -o /dev/null -w 'HTTP %{http_code}\n'
```

**Pass:** both uploads return `200`, replacement produces a new image ID/URL,
user info references the new avatar, and the old URL returns `404`. Download
the new URL and use `cmp` against the second PNG to check actual bytes. Repeat
after API recreation to check persistence.

For deletion, send `DELETE /api/account/avatar` twice with the helper. Both
requests should return `204`. User info must then contain `avatar: null`, and
the deleted file URL must return `404`.

Reference: [avatar implementation and Swagger steps](avatar-image-uploads.md).

## 11. Upload validation, authorization, and file cleanup

```bash
printf 'This is not an image.\n' > "$FEATURE_TEST_DIR/not-image.txt"
feature_api -X PUT "$FEATURE_ORIGIN/api/account/avatar" \
  -F "Image=@${FEATURE_TEST_DIR}/not-image.txt;type=image/png" \
  -w '\nHTTP %{http_code}\n'

# No authentication cookie on this request.
curl --silent --show-error --cacert "$FEATURE_CA" -X PUT \
  "$FEATURE_ORIGIN/api/account/avatar" \
  -F "Image=@${FEATURE_FIRST};type=image/png" -w '\nHTTP %{http_code}\n'
```

**Pass:** fake image returns `400`, anonymous upload returns `401`. If an
avatar already exists, a rejected replacement must preserve it.

| Test | Expected result |
| --- | --- |
| Product with zero images or six images | `400` |
| Empty file, unsupported format, or PNG declared as JPEG | `400` |
| Individual image over 5 MiB, total request below 30 MiB | `400` |
| Multipart body above nginx's 30 MiB limit | `413`; response may be nginx HTML |
| Avatar PUT without required `Image` | `400` |
| Remove all product images with no replacement | `400`, previous images preserved |
| Duplicate/incomplete retained `ImageOrder` or foreign image ID | `400` |
| Product write or avatar deletion without cookies | `401` |
| Second account attempts full PUT/DELETE of the first account's product | `403` |
| Missing product ID or deleted managed image URL | `404` |

For ownership tests, register/login a second account with its own cookie jar.
For partial upload cleanup, compare `docker compose exec api ls -1 /app/uploads`
before and after submitting a product with one valid file followed by the fake
image. Expect `400`, no new product, and no leftover uploaded file. Run on an
idle stack so unrelated uploads do not affect the comparison.

At the end, GET your test product and save all current image URLs, then DELETE
`/api/products/$FEATURE_PRODUCT_ID`. Expect `204`; subsequent GETs for the
product and each managed file must return `404`. Remove the test avatar if it
still exists. The dedicated registered account remains unless separately
deleted through the application's account management flow.

Reference: [product image rules](product-image-uploads.md).

## 12. Secrets, admin bootstrap, and Data Protection

### Offline secret-fetcher regression tests

```bash
bash scripts/test-infisical-core-secrets.sh
bash scripts/test-infisical-stripe.sh
```

**Pass:** both scripts exit 0. They use fake providers and temporary fixtures,
covering validation, permissions, failure preservation, and Stripe enabled/
disabled behavior. They do not prove real Infisical access or real payments.

### Live preparation and mounted files

```bash
make secrets
stat -c '%a %n' secrets secrets/certs secrets/dataprotection
git check-ignore secrets/db_sa_password secrets/admin_password
docker compose exec api sh -ec '
  test -s /run/secrets/db_sa_password
  test -s /run/secrets/admin_password
  test -s /run/secrets/dp_certificate
  test -s /run/secrets/dp_private_key
  echo "Required mounted files are present"
'
```

**Pass:** preparation succeeds, host secret directories have mode `700`,
runtime secret files have mode `444`, Git ignores the local credentials, and
the API can read nonempty required files. `make secrets` handles core files;
Google/Stripe jobs run during `make up`. Do not print secret contents.

For live failure preservation, use a disposable configuration to request a
missing Infisical folder. Expect a nonzero fetch result and unchanged existing
runtime files; compare locally without publishing their contents. Restore
valid configuration afterward. The offline tests exercise this without
changing provider data.

### Initial administrator

On a fresh disposable database, sign in using the configured `ADMIN_EMAIL`
and the password stored securely in Infisical. GET `/api/account/user-info`
with that session and confirm roles include `Admin` and `User`. Open `/admin`.
Restart the API and confirm the same account still works and no duplicate
admin is created. Bootstrap does not reset an existing administrator's password.
A normal test user must be denied admin operations by the server, not merely
hidden from admin navigation.

### Data Protection persistence

1. Sign in with the section 9 curl helper and verify `user-info` returns `200`.
2. Run `docker compose up -d --no-deps --force-recreate api`.
3. After readiness recovers, request `user-info` with the original cookie jar.
4. Inspect saved keys without printing XML contents:

```bash
docker compose exec api sh -ec '
  grep -l "encryptedSecret" /home/app/.aspnet/DataProtection-Keys/*.xml
'
```

**Pass:** the original session still works and the persisted key files contain
encrypted secret material. Both the key-ring volume and its decrypting
certificate/private key are needed. This check does not establish encryption
of SQL data or uploaded files.

References: [infrastructure secrets](INFISICAL_INFRASTRUCTURE_SECRETS.md),
[Data Protection](data-protection-setup.md).

## 13. Google login and two-factor authentication

### Google OAuth integration

1. Ensure `google-secrets` exited 0 and the provider callback configuration
   matches the test origin, including `/signin-google`.
2. In a logged-out browser, open `/account/login` and choose Google sign-in.
3. Complete sign-in with a permitted Google test account whose email is not
   already registered as an unrelated password account. The current controller
   deliberately refuses to link those accounts automatically.
4. Confirm return through `/account/auth-callback`, then verify the application
   shows the signed-in user and allows an authenticated page.
5. Sign out, retry, and separately test cancelling provider consent.

**Pass:** successful provider sign-in establishes the application session;
cancelled sign-in does not. Redirects retain the configured HTTPS origin.
If callback URLs or provider permissions are missing, record the test as
blocked by configuration rather than passed because secret files exist.

### TOTP enrollment, challenge, and disable

Use a dedicated password-based browser account and an authenticator app:

1. Open `/account/settings/security`, start two-factor setup, and scan the QR.
2. Try an incorrect six-digit code. Expect rejection and 2FA still disabled.
3. Submit a current authenticator code. Expect setup success and enabled state.
4. Log out, then submit the correct email/password again. Expect the 2FA form;
   in browser Network tools, the initial login is `401` with `RequiresTwoFactor`.
5. Submit a wrong code: no authenticated session. Submit a current valid code:
   login succeeds and an authenticated page becomes accessible.
6. In security settings, disable 2FA using the confirmation dialog. Log out
   and log back in: password login should now work without a TOTP challenge.

**Pass:** state changes occur only after successful server verification, and
invalid codes do not grant access. Check server/authenticator clock agreement
if valid-looking codes fail. The current frontend has no recovery-code display
or recovery-code login flow; do not claim that experience has been tested.

Reference: [2FA flow and team implementation](role-e-devops/18-two-factor-authentication.md).

## 14. Stripe secret and webhook integration

Use Stripe test credentials only. Follow [Stripe test setup](services/STRIPE_TEST_SETUP.md)
to provision the three settings and match the webhook signing secret to the
actual event destination or local listener.

1. With `STRIPE_ENABLED=false` in `.env`, run `make up`. Expect the secret job
   to exit 0 in disabled mode; payment creation/webhooks return `503` while
   ordinary features remain available.
2. With valid test settings and `STRIPE_ENABLED=true`, run `make up`. Expect
   the fetch job to succeed. GET `/api/payments/config` while authenticated;
   it should return browser configuration with a `pk_test_...` key, without
   backend secret values.
3. For localhost, authorize `make stripe-login`, obtain the listener-specific
   secret using `make stripe-webhook-secret`, save it directly in Infisical,
   then refresh the secret job and restart the API. Treat the printed signing
   secret as confidential. Check `docker compose logs --tail=30 stripe-cli`.
4. On the configured stack, POST `{}` without a valid signature:

```bash
curl --silent --show-error --cacert "$FEATURE_CA" -X POST \
  "$FEATURE_ORIGIN/api/stripewebhooks" -H 'Content-Type: application/json' \
  --data '{}' -w '\nHTTP %{http_code}\n'
```

**Pass:** missing signature returns `400` when configured; disabled mode returns
`503`. This is a routing/configuration check. To prove payments, use an
application-created test order, complete its test payment, observe signed
event delivery and the Paid order state, and resend the event to confirm no
duplicate effects. Perform refund/reconciliation tests from the linked guide
separately; a green fetch job or generic Stripe fixture is insufficient.

## 15. Swagger, API errors, and rate limiting

### Development API documentation

```bash
curl --silent --show-error --fail-with-body --cacert "$FEATURE_CA" \
  "$FEATURE_ORIGIN/openapi/SouqCraft.json" \
  -o "$FEATURE_TEST_DIR/openapi.json"
jq -e '.openapi and .paths' "$FEATURE_TEST_DIR/openapi.json" > /dev/null
```

Open `/swagger` and verify product multipart forms and account endpoints are
listed. **Pass:** Development exposes the JSON document and working UI. In a
separate Production configuration, both routes should be unavailable from
the API. Do not switch a live installation's secrets just to check this.

### API errors

Send a request for a known missing product ID, an invalid upload, and a protected
request without cookies. Expect `404`, `400`, and `401` respectively, with
appropriate error responses. Unexpected errors in Production must not expose
stack traces. Do not assume every error body has the same shape: Identity,
validation, and nginx can generate their own responses.

### Backend limiter — run last on an idle disposable stack

Test inside the API container so nginx's separate limiter does not obscure
the backend result:

```bash
docker compose exec -T api sh -c '
  i=0
  while [ "$i" -lt 120 ]; do
    curl -sS -o /dev/null -w "%{http_code}\n" \
      http://127.0.0.1:8080/api/products?pageSize=1
    i=$((i + 1))
  done
' | sort | uniq -c
docker compose exec api curl -sS -i \
  'http://127.0.0.1:8080/api/products?pageSize=1'
```

**Pass:** an ordinary idle run that stays in one 60-second window yields
successful requests followed by `429`; the backend rejection has a JSON error
and normally a `Retry-After` header. The configured allowance is 100 requests
per 60 seconds per normalized IP, with no queue. If the loop crosses a window
boundary, repeat from an idle window before drawing conclusions. Wait for
the allowance to reset before continuing other API tests.

Through nginx, ordinary `/api/` traffic has a separate shared `500r/m` bucket
with burst 100. A `429` there can have an nginx body. Health checks bypass that
ordinary API location. Stripe POST webhooks have their own gateway allowance;
SignalR uses a separate backend concurrency policy.

References: [rate limiting](services/RATE_LIMITING.md),
[OpenAPI/Swagger](services/OPENAPI_SWAGGER.md).

## 16. Product querying, cache invalidation, and frontend integration

Use known products with different prices, brands, and types:

| Test | Expected result |
| --- | --- |
| GET `/api/products?pageIndex=1&pageSize=2` | `200`, pagination metadata and at most two entries |
| GET `/api/products?pageIndex=0&pageSize=999` | Page index normalizes to 1, size caps at 50 |
| Search with surrounding whitespace and mixed case | Same matches as the normalized search |
| Brand/type filtering and price sorting from `/shop` | Returned items match the selected filters and sort |
| Open product, then edit its name/price/images as owner | A fresh GET reflects the mutation despite an earlier cached read |
| Delete a previously read product | A fresh product GET returns `404`, without waiting five minutes |
| Switch English/French/Arabic | Supported UI strings change; Arabic uses right-to-left layout |
| Switch light/dark mode, then reload | Selected theme persists and content stays readable |
| Refresh a nested Angular route | nginx serves the frontend and Angular resolves the route |

For a meaningful cache test, GET the product and relevant list before editing,
then repeat both afterward. Current product caching uses version invalidation
and a five-minute expiry; old physical Redis keys can remain until expiry.
Use fresh HTTP requests rather than a page already holding local state.

These are integration checks around shared marketplace/frontend functionality.
For contribution boundaries and query details, see
[application integration](role-e-devops/11-application-integration.md) and
[specifications/pagination](backend-specifications-pagination.md).

## 17. Build validation and GitHub automation

To reproduce the main local build checks, use .NET 10 and Node 22:

```bash
dotnet restore backend/Ecommerce.slnx
dotnet build backend/Ecommerce.slnx --configuration Release --no-restore
npm --prefix client ci
npm --prefix client run build -- --configuration production
bash scripts/test-infisical-core-secrets.sh
bash scripts/test-infisical-stripe.sh
docker compose config --quiet
docker compose build api ef-update client nginx mssql
```

**Pass:** each command exits 0. Local Compose validation/builds require prepared
configuration files. CI creates disposable fixtures using
`scripts/prepare-ci-secrets.sh`; that generator is restricted to CI and refuses
an existing `secrets/` directory. Do not run it over local runtime secrets.

On an existing non-draft PR targeting `main`, inspect GitHub Actions and confirm
both `Backend and frontend build` and `Docker and Compose validation` pass for
the latest commit. The workflow checks PR changes merged with current `main`
in the runner. Draft PRs skip those jobs. Builds do not start the stack or
prove migrations, restore, OAuth, uploads, or payments work at runtime.

For Discord automation, inspect a previously authorized PR/review event and
its `Discord PR Notification` run, then confirm the existing corresponding
channel message contains the correct PR title, author, branch, and link.
Generating a new test event can send a message; do that only when intended.
Covered events include opened/reopened/closed PRs, review requests, and
submitted reviews. Missing webhook configuration is a configuration failure,
not evidence that delivery passed.

Reference: [CI and collaboration](role-e-devops/06-ci-and-collaboration.md).

## 18. Record results and finish

Record the source revision with `git rev-parse HEAD`, date, environment, and
tester. Attach only sanitized output or screenshots. Keep cookie jars, login
request JSON, QR secrets, archives, and private keys out of shared evidence.

| Feature | Actual result / evidence | Pass / Fail / Blocked / Not run |
| --- | --- | --- |
| Startup, migrations, and Angular routes | | |
| HTTPS redirect and proxy/network configuration | | |
| Healthy readiness and JSON status | | |
| Redis/SQL failure and recovery | | |
| Manual backup and success marker | | |
| Failed backup preserves marker | | |
| Cron schedule and retention | | |
| Stale backup degrades status only | | |
| Database restore returns known SQL data | | |
| Portable DR archive and replacement-host restore | | |
| DR refusal cases and recovery limits | | |
| Product upload, reorder, replacement, persistence | | |
| Avatar replacement, persistence, deletion | | |
| Upload validation, ownership, and orphan cleanup | | |
| Secret regression scripts and live preparation | | |
| Admin bootstrap and Data Protection persistence | | |
| Google login and TOTP enrollment/challenge/disable | | |
| Stripe disabled/configured/webhook behavior | | |
| Swagger, errors, and rate limiting | | |
| Product queries, cache invalidation, language/theme | | |
| Local builds and GitHub/Discord automation | | |

Finish by restarting any stopped dependencies and the ordinary backup scheduler,
removing the temporary cron container, restoring test configuration, deleting
the dedicated test product/avatar and SQL marker, and logging out the test
session with `POST /api/account/logout` (expected `204`). Remove the temporary
directory stored in `FEATURE_TEST_DIR` when its evidence is no longer needed;
it contains a password and authentication cookies. Securely retain or remove
test DR archives according to whether they are still needed for recovery.
