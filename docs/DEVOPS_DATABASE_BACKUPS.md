# DevOps: scheduled SQL Server backups

This change adds a separate Docker container that backs up the application's
SQL Server database every day. The defaults are **4 AM, Africa/Casablanca
time**, with backups kept for **7 days**.

## How it works

1. The `mssql` service runs SQL Server and keeps application data in the
   existing `mssql-data` volume.
2. The `backup` service runs cron, a program that starts commands on a schedule.
3. At the configured time, cron runs `scripts/backup.sh`, installed at
   `/usr/local/bin/backup.sh` inside that container.
4. The script connects to SQL Server and sends a native `BACKUP DATABASE`
   command. SQL Server writes a new timestamped `.bak` file.
5. After success, the script deletes expired backups for that database.

Both containers mount the same `mssql-backups` volume at
`/var/opt/mssql/backup`. SQL Server writes the file, and the backup container
can then find it and remove expired files. The backup container connects over
the Compose `backend` network; it does not need the Docker socket.

The application continues using its configured database. The backup scripts
do not change its connection settings, recovery model, tables, or data.

## Files added or changed

| File | Purpose |
| --- | --- |
| `.env.example` | Provides the default schedule and retention settings alongside the existing database settings. |
| `docker-compose.yml` | Adds the `backup` service, shares the backup volume, and passes `.env` and the password secret to the container. |
| `sqlServer/Dockerfile` | Defines the shared `base`, scheduled `backup`, and SQL Server `server` build targets. |
| `scripts/backup-entrypoint.sh` | Creates the cron configuration from environment variables, then starts cron. |
| `scripts/backup.sh` | Reads the password secret, creates the SQL backup, and removes expired backups. |
| `scripts/restore.sh` | Finds, verifies, and restores the newest full backup for the configured database. |
| `scripts/disaster-backup.sh` | Creates and exports a fresh SQL backup, then packages it with settings, secrets, and source revision. |
| `scripts/disaster-restore.sh` | Validates and extracts an archive, restores settings, secrets, and the database, then starts the application. |
| `Makefile` | Creates the backup volume during startup and provides backup, restore, and log commands. |
| `README.md` | Gives a short setup and usage guide. |
| `docs/DEVOPS_DATABASE_BACKUPS.md` | Explains the complete change. |

The local `.env` was also given the new defaults. It is ignored by Git and
stays on this machine; `.env.example` is the versioned template. Passwords,
generated secrets, database files, and `.bak` files are not committed.

## Environment settings

Configure the following in `.env` before starting the application:

```dotenv
DB_SERVER=mssql,1433
DB_NAME=Ecommerce
DB_USER=sa
DB_SA_PASSWORD_FILE=/run/secrets/db_sa_password
BACKUP_SCHEDULE="0 4 * * *"
BACKUP_RETENTION_DAYS=7
```

| Setting | Meaning |
| --- | --- |
| `DB_SERVER` | SQL Server's network address and port inside Compose. |
| `DB_NAME` | Database to back up; this project defaults to `Ecommerce`. |
| `DB_USER` | SQL login used for the backup. |
| `DB_SA_PASSWORD_FILE` | Path to the mounted password secret inside the container. |
| `BACKUP_SCHEDULE` | Cron schedule; `0 4 * * *` means minute zero, hour four, every day. |
| `BACKUP_RETENTION_DAYS` | Positive number of days to retain backups. |

The actual password remains in `secrets/db_sa_password` on the host. Compose
mounts it as a secret, and the script reads it into `SQLCMDPASSWORD`, the
environment variable understood by `sqlcmd`. It does not print the password or
put it in a command-line argument.

The backup image configures `Africa/Casablanca` as its timezone. Cron uses that
timezone even if the host uses a different timezone or older timezone data.
Changing the schedule does not require a host cron job. The earlier host cron
entry was removed when scheduling moved into the container.

After changing `.env`, run `make up` to recreate containers with the settings.
For an existing `.env`, add the new backup settings yourself: `make env` only
copies `.env.example` when `.env` is missing.

## Dockerfile and startup

The Dockerfile has three targets:

- `base` prepares the backup directory with owner `mssql`, group `root`, and
  permissions `770`, allowing SQL Server to write there.
- `backup` installs cron and timezone data, and includes the backup, scheduler,
  and restore scripts from `scripts/`.
- `server` starts SQL Server through the existing `init.sh` as the `mssql` user.

Both services build from the project root using `sqlServer/Dockerfile`, so
the image can copy scripts from `scripts/` and `sqlServer/init.sh`.
Compose selects `server` for `mssql` and `backup` for the scheduler. The
scheduler starts after SQL Server is healthy and uses `restart: unless-stopped`.

`backup-entrypoint.sh` writes the configured connection, secret-file path,
retention, and schedule into `/etc/cron.d/database-backup`. This is needed
because cron does not automatically inherit every container environment
variable. It then runs `exec cron -f`: `-f` keeps cron in the foreground so the
container stays running.

The cron job sends output to the container's standard output, making automatic
backup results available through Docker logs. There is no host `backup.log`
dependency in the current implementation.

## Backup and cleanup commands

`backup.sh` uses SQL Server's own `BACKUP DATABASE` command:

- `COPY_ONLY` creates a full backup without changing the differential-backup
  base used by other backup procedures.
- `CHECKSUM` checks available page checksums and writes backup checksums.
- `sqlcmd -S` selects the server; `-U` selects the login.
- `-C` trusts the SQL Server certificate used by this local stack.
- `-b` returns an error status when SQL fails; `-Q` runs the query and exits.
- Bash `set -e` stops the script when a command fails.

Each filename contains `DB_NAME` and a timestamp including fractional seconds,
for example `Ecommerce_20261102_040000_123456789.bak`.

After a successful backup, `find` checks files directly inside the backup
directory. It only deletes files matching `${DB_NAME}_*.bak` whose modification
time is older than `BACKUP_RETENTION_DAYS`. This is an age limit, not a limit on
the number of files. If the SQL backup fails, cleanup is skipped. A retention
value of zero or less is rejected before the backup starts.

The configured database must already exist. The application's usual migration
and seed workflow prepares it; the backup service does not create databases or
seed application data. Connection or backup errors appear in the job output.

## Daily use

```sh
make up           # Prepare secrets/volume, build images, and start the stack.
make backup       # Run a backup immediately through a temporary backup container.
make backup-logs  # Follow the backup container's logs; Ctrl+C exits log viewing.
```

Docker commands are in the Makefile. The backup shell script contains the SQL
backup and file-cleanup work, with no Docker CLI calls.

The computer, Docker, SQL Server, and backup container must be running at the
scheduled time. Cron does not catch up a missed job after downtime. A manual
`make backup` can be used after restarting the stack.

## Volumes and project cleanup

`mssql-data` keeps its existing mount at `/var/opt/mssql`. The new volume is
named exactly `mssql-backups` and is declared `external: true`. `make up`
explicitly creates it before starting Compose.

| Command | Application database volume | Backup volume |
| --- | --- | --- |
| `make down` or `make clean` | Kept | Kept |
| `make fclean` or `make re` | Deleted | Kept |
| `docker compose down -v` | Deleted | Kept |

`fclean` also removes generated secrets and local images. The external backup
volume has a separate lifecycle, so Compose does not delete it.

To intentionally delete all backups, first remove containers using the volume,
then use `docker volume rm mssql-backups`. `docker volume prune -a` can also
delete this named volume when no container references it. These commands are
not part of routine backup cleanup.

Both volumes remain on the same Docker host. Container replacement preserves
them, but host/disk failure or deletion of Docker storage can lose both. This
change adds local full backups, retention, manual restore, and portable disaster
archives. Off-host transfer is manual; transaction-log backups are not included.

## Manual recovery

Run `make up` to build the updated backup image and start SQL Server, then run
`make restore`. The script finds `${DB_NAME}_*.bak` files in the backup volume
and selects the newest by the timestamp in its filename. No restore filename
setting is needed. It fails with a message if no matching backup exists; it
does not fall back to an older file if the newest backup fails verification.

This **overwrites `DB_NAME`**, discarding changes since the selected backup.
The Make target first checks that a matching backup exists. If none exists,
it exits without stopping services. `make backup` uses a temporary container
and works even when the scheduler is stopped, provided SQL Server is running.
The restore target then stops `api` and `backup` and runs `restore.sh` in a temporary
container using the existing backup image, settings, secret, and volume.
SQL Server must already be running. No additional service is needed.
Only letters, numbers, `_`, `-`, and `.` are accepted in database and backup
names, keeping SQL construction simple without escape expressions.

The script verifies backup checksums before changing the database, disconnects
existing sessions with `SINGLE_USER WITH ROLLBACK IMMEDIATE`, and runs
`RESTORE DATABASE ... WITH REPLACE, RECOVERY, CHECKSUM`. It restores the
backup's original file paths, which match this stack. It also supports a
missing database on a fresh SQL Server data volume. Use backups of the same
configured database from this stack, not backups from arbitrary servers.

After success, the database is set to `MULTI_USER` and the Make target starts
the API and scheduler again. On SQL failure, the script attempts to return an
online database to `MULTI_USER` and exits unsuccessfully; the services stay
stopped for investigation and retry. Redis, server logins, and secrets are
outside this database restore.

## Disaster recovery

The Makefile calls `scripts/disaster-backup.sh` and `scripts/disaster-restore.sh`.
These scripts handle the Docker commands and temporary work folders. Backup
creates and exports a fresh database backup before packaging the archive.
Recovery extracts and validates the archive, builds the images, starts SQL
Server, imports the backup, and starts the application with `make up`.

Use `make disaster-backup` on the working stack, then copy the resulting
`disaster-backup/disaster_<timestamp>.tar.gz` to another computer or drive.
Set `DISASTER_BACKUP_DIR="/path/to/backups"` in `.env` to change the folder.
Passing it to a Make command overrides `.env`. If `.env` is missing, pass the
path explicitly when restoring. Without a setting, it uses `disaster-backup/`.
Relative paths
start at the project root; absolute paths and paths containing spaces work too.
The archive contains secrets and has owner-only read/write permissions.
On a replacement host, check out the saved source revision, copy the archive
into `disaster-backup/`, and run `make disaster-restore`. The source revision
must include these scripts. See [the README](../README.md#disaster-recovery)
for prerequisites, scope, and the verification procedure.

## Validation completed

The implementation was tested with real SQL Server and backup containers in
isolated Compose stacks, using temporary databases and volumes:

- Built the `server` and `backup` Dockerfile targets successfully.
- Checked Bash syntax, Compose configuration, and Git whitespace errors.
- Created native backups and confirmed SQL Server recorded `is_copy_only = 1`
  and `has_backup_checksums = 1`.
- Confirmed the default cron configuration is daily at 4 AM with seven-day
  retention.
- Tested a different database name, password-secret path, and three-day
  retention, confirming the values reached both manual and cron jobs.
- Triggered a real cron job with a temporary every-minute schedule in the
  disposable test container and confirmed its output appeared in Docker logs.
- Confirmed old matching files were deleted, recent and unrelated files were
  kept, and a failed backup preserved old files.
- Confirmed source test data remained available and nonpositive retention was
  rejected.
- Confirmed the external backup volume survived routine container cleanup and
  `down -v`, with backup-file hashes unchanged.
- Built the updated backup image and restored backed-up rows into both an
  existing and a missing test database in a disposable SQL Server container.
- Confirmed corrupt backups leave existing data intact, invalid filenames
  fail, and a failed restore returns an online database to `MULTI_USER`.
- Confirmed automatic restore selects the newest matching filename timestamp,
  ignores unrelated database backups and file modification times, and fails
  clearly when no matching backup exists.
- Confirmed manual backup succeeds with the scheduler stopped. Checked Make
  command ordering with a simulated Docker command: a missing backup does not
  stop services, a failed restore does not restart them, and success does.

The every-minute schedule was only a test setting. The project defaults remain
4 AM and seven days. Test containers and disposable volumes were removed; the
existing application's database and backup volumes were not replaced. These
tests do not claim that a production 4 AM run was observed.

The configurable disaster folder was also checked in a temporary project with
simulated Docker commands: default, relative, and absolute paths with spaces;
archive contents and permissions; restore ordering and secret permissions;
newest-archive selection; missing folders and archives; corrupt archives;
failed exports and restores; password mismatches; and invocation from another
directory; `.env` folder settings and command-line overrides; and recovery
with missing `.env` and secrets. All 17 checks passed, along with Bash syntax, Compose configuration,
and Git whitespace checks. These checks did not run a live SQL disaster restore.
