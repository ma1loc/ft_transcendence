#!/bin/bash
set -e

test "$BACKUP_RETENTION_DAYS" -gt 0
SQLCMDPASSWORD=$(cat "$DB_SA_PASSWORD_FILE")
export SQLCMDPASSWORD
backup="/var/opt/mssql/backup/${DB_NAME}_$(date +%Y%m%d_%H%M%S_%N).bak"

/opt/mssql-tools18/bin/sqlcmd -S "$DB_SERVER" -U "$DB_USER" -C -b -Q \
    "BACKUP DATABASE [$DB_NAME] TO DISK = N'$backup' WITH COPY_ONLY, CHECKSUM;"

uploads="${backup%.bak}.uploads.tar.gz"
tar -czf "$uploads.tmp" -C /var/opt/mssql/uploads .
mv "$uploads.tmp" "$uploads"

echo "Backup saved: $backup"
echo "Images saved: $uploads"

# Publish only successful completion metadata, never credentials or backup contents.
status_file="${BACKUP_STATUS_FILE:-/var/opt/mssql/status/last-success}"
mkdir -p "$(dirname "$status_file")"
status_tmp=$(mktemp "${status_file}.XXXXXX")
trap 'rm -f -- "$status_tmp"' EXIT
date -u +'%Y-%m-%dT%H:%M:%SZ' > "$status_tmp"
chmod 644 "$status_tmp"
mv -f -- "$status_tmp" "$status_file"
trap - EXIT

find /var/opt/mssql/backup -maxdepth 1 -type f \( -name "${DB_NAME}_*.bak" -o -name "${DB_NAME}_*.uploads.tar.gz" \) ! -newermt "$BACKUP_RETENTION_DAYS days ago" -print -delete
