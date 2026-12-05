#!/bin/bash
set -e

# Backup filenames contain timestamps, so the last name is the newest backup.
# Disaster recovery passes its archived filename; normal restore uses the newest.
backup_file=${1:-$(find /var/opt/mssql/backup -maxdepth 1 -type f -name "${DB_NAME}_*.bak" -printf '%f\n' | sort | tail -n 1)}

# Simple names let us use the settings directly in SQL.
case "$DB_NAME$backup_file" in
    *[!a-zA-Z0-9_.-]*)
        echo "Database and backup names can only contain letters, numbers, _, - and ." >&2
        exit 1
        ;;
esac

backup="/var/opt/mssql/backup/$backup_file"
if [ ! -f "$backup" ]; then
    echo "No backup found for $DB_NAME. Run make backup first." >&2
    exit 1
fi

uploads="${backup%.bak}.uploads.tar.gz"
if [ ! -f "$uploads" ]; then
    echo "Missing image backup: $uploads. Run make backup to create a SQL and images backup." >&2
    exit 1
fi
# Validate the saved images before changing SQL or deleting current files.
gzip -t "$uploads"
tar -tzf "$uploads" > /dev/null

# Read the existing database password secret.
SQLCMDPASSWORD=$(cat "$DB_SA_PASSWORD_FILE")
export SQLCMDPASSWORD

# Check the backup, restore it, and allow normal connections again.
/opt/mssql-tools18/bin/sqlcmd -S "$DB_SERVER" -U "$DB_USER" -d master -C -b -x -Q "
BEGIN TRY
    RESTORE VERIFYONLY FROM DISK = N'$backup' WITH CHECKSUM;
    IF DB_ID(N'$DB_NAME') IS NOT NULL
        ALTER DATABASE [$DB_NAME] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    RESTORE DATABASE [$DB_NAME] FROM DISK = N'$backup'
        WITH REPLACE, RECOVERY, CHECKSUM;
    ALTER DATABASE [$DB_NAME] SET MULTI_USER;
END TRY
BEGIN CATCH
    IF DATABASEPROPERTYEX(N'$DB_NAME', 'Status') = 'ONLINE'
        ALTER DATABASE [$DB_NAME] SET MULTI_USER;
    THROW;
END CATCH;"

# Replace the current image volume contents with the saved files.
find /var/opt/mssql/uploads -mindepth 1 -delete
tar --same-owner --same-permissions -xzf "$uploads" -C /var/opt/mssql/uploads

echo "Restored $DB_NAME and images from $backup"
