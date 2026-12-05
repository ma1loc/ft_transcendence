# Minimal feature tests — SouqCraft / Role E

Run commands from the repository root. These are manual test instructions,
not a record of tests already passed. Record Pass / Fail / Not run for each test.

Use a disposable stack for restore, DR, retention, and dependency-failure tests.
Restore replaces the database; DR also replaces local configuration and secrets.
The examples assume development ports and certificate; adjust for your `.env`.
Normal startup requires configured Infisical access and any enabled providers.

## 1. Start the application

```bash
make up
make ps
```

**Pass:** SQL Server, Redis, API, and nginx become healthy; setup/migration jobs
exit successfully. Open `https://localhost:8443/shop` and refresh: the shop loads.
The client container is a one-time asset job, so exit code 0 is expected.

## 2. Test backup

```bash
make backup

curl --cacert secrets/certs/dev.crt \
  https://localhost:8443/health/status
```

**Pass:** the command prints `Backup saved:`. Status reports
`backups.state: "recent"` with a fresh `lastSuccessfulAt`.
A successful backup alone does not prove recovery; run the restore test next.

## 3. Test database restore

Use two throwaway accounts to prove the database returns to its earlier state:

1. Register account **A** and confirm login works.
2. Stop the scheduler and take a backup:

   ```bash
   docker compose stop backup
   make backup
   ```

3. Register account **B**, then log out. Do not take another backup.
4. Restore the latest backup:

   ```bash
   make restore
   ```

5. Try fresh logins for both accounts; do not reuse an existing session.

**Pass:** A can log in; B cannot, because B was created after the backup.
API and backup services restart successfully.

If restore fails after stopping services, diagnose the error, then restart them
when SQL Server is ready:

```bash
docker compose start api backup
```

## 4. Test disaster recovery — DR

On the source machine, create a throwaway account and confirm it works, then run:

```bash
make disaster-backup DISASTER_BACKUP_DIR=/tmp/souqcraft-dr-test
```

**Pass:** the command prints `Disaster backup saved:` with a `.tar.gz` path.
The archive contains a fresh SQL backup, `.env`, `secrets/`, and `source-commit.txt`.

Copy the archive securely to a **separate test VM or Docker daemon**. A second
checkout on the same daemon can collide with existing containers and volumes.
On the replacement machine:

1. Check out the commit recorded in the archive's `source-commit.txt`.
2. Arrange Infisical access and compatible provider settings.
3. Put the archive in `/tmp/souqcraft-dr-test`, with no other candidate archives.
4. From the repository root, run:

   ```bash
   make disaster-restore DISASTER_BACKUP_DIR=/tmp/souqcraft-dr-test
   make ps
   make backup
   ```

**Pass:** services become healthy, the shop opens, and the archived account can
log in with a fresh session. The new backup establishes fresh status metadata.

The archive contains passwords/private keys and is not encrypted. It includes
SQL data, `.env`, and host secrets, but excludes uploaded image files, Redis
data, and the Data Protection key ring. Existing sessions and images therefore
need separate recovery coverage. Infisical login and Google/Stripe runtime
settings also need to be prepared again.

## 5. Minimal checks for the other features

| Feature | Smallest useful test | Pass |
| --- | --- | --- |
| HTTPS | Open `http://localhost:8081/shop`. | Redirects to HTTPS with the same path. |
| Health | Open `/health` and `/health/status`. | Readiness is healthy; status is healthy after a successful backup. Before the first backup, status may legitimately be degraded. |
| Dependency failure | Run `docker compose stop redis`, check health, then `docker compose start redis`. Repeat separately for `mssql`. | `/health` returns `503` during failure; JSON identifies the failed dependency; both recover after restart. Allow time for timeouts and reconnection. |
| Scheduled backup | Run `docker compose exec backup cat /etc/cron.d/database-backup`; observe an actual scheduled run with `make backup-logs`. | Schedule matches configuration; a new backup advances the success timestamp. Press Ctrl+C to stop following logs. |
| Retention | On a disposable stack, age a matching **dummy** backup beyond `BACKUP_RETENTION_DAYS`; run `make backup`. Never age a real backup. | Old matching dummy disappears; recent matching dummy and an old nonmatching file remain. Remove remaining dummies. |
| Secrets | Run `bash scripts/test-infisical-core-secrets.sh` and `bash scripts/test-infisical-stripe.sh`. | Both exit successfully. These scripts test preparation logic; successful startup separately proves live provider access. |
| Admin bootstrap | Log in using the configured admin account. | Admin functionality is accessible. |
| Session persistence | Log in, run `docker compose up -d --no-deps --force-recreate api`, wait for readiness, then refresh. | Login remains valid with the persistent key ring. |
| Product images | Upload two images, reorder them, replace one, then fetch again after API recreation. | Correct images/order persist; removed image URL returns `404`. |
| Avatar | Upload, replace, then delete an avatar. | New image appears; old/deleted image URLs return `404`. |
| Upload validation | Upload a fake image and try an upload while logged out. | Fake image gets `400`; anonymous upload gets `401`; rejected replacement preserves the original image. |
| Ownership | As another user, try editing someone else's product/images. | Request is denied; original content remains. |
| Google login | Sign in through Google. | Returns to the application authenticated. |
| TOTP / 2FA | Enable it, log out, then log in with an incorrect and correct code. | Incorrect code fails; correct code completes login. |
| Stripe | Pay for an application-created order using Stripe test credentials. | Signed webhook arrives and the order becomes Paid. Resending the event causes no duplicate effects. |
| Swagger/errors | Open `/swagger` in Development; request a known missing product. | API docs load; missing product returns `404`. |
| Rate limiting | Run the loop below last, on an idle disposable stack. | Successful responses are followed by `429` within one 60-second window. |
| Search/cache | Search/filter products; read a product, edit it, then fetch its detail and list again. | Filters match; fresh requests show the edit immediately. |
| Language/theme | Switch English/French/Arabic and theme; reload. | Supported translations render, Arabic uses RTL, theme persists. |
| CI | Inspect the latest non-draft PR targeting `main`. | Backend/frontend and Docker/Compose checks pass for the latest commit. |
| Discord automation | Inspect an existing authorized PR/review event, its workflow run, and corresponding notification. | Message has the correct PR details and link. Only trigger a new event when sending that notification is intended. |

Run the rate-limit test inside the API container so nginx's separate limiter
does not obscure the backend result:

```bash
docker compose exec -T api sh -c '
  i=0
  while [ "$i" -lt 120 ]; do
    curl -sS -o /dev/null -w "%{http_code}\n" \
      http://127.0.0.1:8080/api/products?pageSize=1
    i=$((i + 1))
  done
' | sort | uniq -c
```

The default backend allowance is 100 requests per 60 seconds per IP. If the loop
crosses a window boundary, repeat from an idle window. Let the allowance reset
before further API tests.

## 6. Finish and record results

Record the revision (`git rev-parse HEAD`), date, environment, and Pass / Fail /
Not run for each feature. Keep passwords, cookies, private keys, and DR archives
out of shared screenshots and logs.

Restart stopped dependencies and the ordinary backup scheduler, log out, and
remove only the throwaway accounts, products, and files created for these tests.
Do not use `make fclean`, `make re`, or `make prune` for persistence checks.

For deeper steps, see [backup and DR](DEVOPS_DATABASE_BACKUPS.md),
[image uploads](image-upload-testing.md), [avatars](avatar-image-uploads.md),
[health/status](health-checks-and-status.md), and
[Stripe test setup](services/STRIPE_TEST_SETUP.md).
