#!/bin/bash
set -e

# Cron needs these settings explicitly; it does not inherit all container env.
cat > /etc/cron.d/database-backup <<EOF
DB_SERVER="$DB_SERVER"
DB_NAME="$DB_NAME"
DB_USER="$DB_USER"
DB_SA_PASSWORD_FILE="$DB_SA_PASSWORD_FILE"
BACKUP_RETENTION_DAYS="$BACKUP_RETENTION_DAYS"
BACKUP_STATUS_FILE="${BACKUP_STATUS_FILE:-/var/opt/mssql/status/last-success}"
$BACKUP_SCHEDULE root /usr/local/bin/backup.sh >> /proc/1/fd/1 2>&1
EOF

exec cron -f
