# 09 — Scheduled backups, database restore, and disaster recovery

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Uploads](08-uploads-and-file-management.md) · Next: [Health](10-health-and-status.md)

## Presentation message

“I implemented scheduled SQL backups and restore commands, then added an archive workflow that carries the database backup, configuration, host secrets, and exact source revision to a replacement machine.”

Evidence: `2a17d4d6`, `a41358a4`, `741d39dc`, `2e8bef74`, `2f90b96a`, and `615840b0`. Successful-backup status metadata was added in `a8dae1de`.

## Scheduled database backups

[backup-entrypoint.sh](../../scripts/backup-entrypoint.sh) writes cron configuration and explicitly supplies database, password-file, retention, and status-file settings. Cron does not automatically inherit every container environment variable. The job writes output to the container log stream, and `cron -f` remains the foreground process.

[backup.sh](../../scripts/backup.sh):

1. Requires positive retention days.
2. Reads the SQL password file into `SQLCMDPASSWORD` rather than embedding it in SQL text.
3. Creates a uniquely timestamped `${DB_NAME}_...bak` filename.
4. Runs `BACKUP DATABASE ... WITH COPY_ONLY, CHECKSUM` using `sqlcmd -b`.
5. Writes a UTC completion timestamp through a temporary file and rename.
6. Removes matching database backup files older than the configured retention age.

`COPY_ONLY` makes the backup independent of changes to an ordinary differential backup base. `CHECKSUM` enables SQL Server backup checksum handling. Neither substitutes for a restore demonstration.

SQL Server and the backup service mount the same external `mssql-backups` volume. The backup command asks SQL Server to write the file at its mounted path; the client service then uses its own mount to inspect/manage the resulting files. The schedule defaults to 04:00 daily in `Africa/Casablanca`, with seven-day retention.

## Backup status metadata

The backup service writes `last-success` in a separate metadata volume after SQL backup success. The API mounts that volume read-only. A failed SQL command prevents a new success timestamp. A later retention failure can still occur after the successful backup timestamp has been published.

The marker records completion time; it contains no backup contents or credentials. It does not demonstrate that an archive is off-host or that the database can be recovered. See [Health reporting](10-health-and-status.md).

## Normal database restore

[restore.sh](../../scripts/restore.sh) selects an explicit archived filename or the latest timestamped backup. It checks the name/path and requires the file to exist. Its SQL sequence is:

1. `RESTORE VERIFYONLY ... WITH CHECKSUM`.
2. If the database exists, enter `SINGLE_USER WITH ROLLBACK IMMEDIATE`.
3. `RESTORE DATABASE ... WITH REPLACE, RECOVERY, CHECKSUM`.
4. Return to `MULTI_USER`, including an error-path attempt when the database is online.

`make restore` first checks that a matching backup exists, stops API and backup services, runs the restore job, then starts the services again on success. If the restore command fails, Make stops and its final restart line is not executed; operators must diagnose the failure and intentionally recover service availability.

This restores SQL state. It does not roll uploaded image bytes back to the same point in time.

## Disaster archive creation

[disaster-backup.sh](../../scripts/disaster-backup.sh) uses restrictive `umask 077`, a temporary workspace, and cleanup traps. It makes a fresh SQL backup, exports the newest matching `.bak` through the backup container, copies `.env` and host `secrets/`, writes `git rev-parse HEAD` to `source-commit.txt`, and compresses the bundle. The final archive is published by renaming a temporary archive.

`DISASTER_BACKUP_DIR` can select the destination; otherwise the script uses `disaster-backup`. Creating the archive locally does not automatically copy it to a different machine or drive. The archive contains passwords and private keys and is access-restricted, but the script does not encrypt the tarball.

Unlike the core secret fetcher, the disaster scripts currently source `.env` to obtain the archive-directory setting. They therefore assume a trusted local `.env` file.

## Disaster restore sequence

[disaster-restore.sh](../../scripts/disaster-restore.sh):

1. Find and extract the latest disaster archive into a temporary directory, preserving file modes.
2. Require `.env`, a database password file, and a SQL backup.
3. Require the current checkout to match `source-commit.txt`; it does not switch commits automatically.
4. Reject a different existing database password and instruct use of a fresh replacement checkout.
5. Copy configuration and host secrets into place.
6. Create the external backup volume, build SQL/backup images, stop API/backup, and start SQL Server with a readiness wait.
7. Copy the archived `.bak` into the backup volume with the required ownership and run the explicit restore.
8. Call `make up` to resume the application.

Current `make up` still requires Infisical login/access and fetches secrets. The archive does not include the CLI login volume, and its copied host secrets do not make recovery fully independent of Infisical. Environment-specific Google/Stripe values must also be available to their startup jobs.

## Exactly what is covered

| State | Included in disaster archive? | Consequence |
| --- | --- | --- |
| SQL records and image metadata | Yes, through fresh `.bak` | Database can be restored through the scripted flow |
| `.env` | Yes | Restore uses matching deployment settings |
| Host database/admin/TLS/Data Protection secret files | Yes, through `secrets/` | Sensitive configuration travels with the archive |
| Source commit identifier | Yes | Detect code/backup revision mismatch |
| Git checkout and dependency/image artifacts | No | Matching source and required build/runtime access are needed |
| Uploaded image bytes | No | Restored image metadata can reference missing files |
| Data Protection key-ring XML volume | No | Existing protected sessions/tokens may become unreadable despite retaining the certificate pair |
| Redis volume | No | Cart/cache state is outside this archive |
| Infisical login volume | No | Authenticate again on the replacement machine |
| Runtime Google/Stripe volumes | No | Fetch again from the configured provider |

The implemented archive is a database/configuration recovery workflow. Full marketplace state recovery also needs a consistent strategy for the omitted persistent state. This review documents that boundary without changing the scripts.

## Recovery objectives and proof

A daily schedule suggests up to roughly one day's database changes between successful backups, but outages or missed jobs can increase that gap. No measured recovery-point or recovery-time guarantee is established here.

For a controlled defense, record a known database record and image, take the relevant backup, restore into a suitable test environment, and compare the data and file state. Record elapsed time and failures. No restore or destructive cleanup was run for this documentation task.

Read [database backup guide](../DEVOPS_DATABASE_BACKUPS.md). Exact active/predecessor file evidence: [Infrastructure catalog](13-files-infrastructure.md), [Historical catalog](17-files-history.md).
