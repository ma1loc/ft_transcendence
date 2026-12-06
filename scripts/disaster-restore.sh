#!/bin/bash
set -euo pipefail
umask 077

cd "$(dirname "${BASH_SOURCE[0]}")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
# An explicit command-line path takes priority over the .env setting.
if [ -z "${DISASTER_BACKUP_DIR:-}" ] && [ -f .env ]; then
    source .env
fi
backup_dir=${DISASTER_BACKUP_DIR:-disaster-backup}

if [ ! -d "$backup_dir" ]; then
    echo "Copy a disaster archive into $backup_dir/ first." >&2
    exit 1
fi
archive=$(find "$backup_dir" -maxdepth 1 -type f -name 'disaster_*.tar.gz' | sort | tail -n 1)
if [ ! -f "$archive" ]; then
    echo "Copy a disaster archive into $backup_dir/ first." >&2
    exit 1
fi

# Keep secret-file permissions so the containers can read them after recovery.
tar --no-same-owner --same-permissions -xzf "$archive" -C "$work"
test -s "$work/.env"
test -s "$work/secrets/db_sa_password"
test -n "$(find "$work" -maxdepth 1 -type f -name '*.bak' -print -quit)"

archived_backup=$(find "$work" -maxdepth 1 -type f -name '*.bak' | sort | tail -n 1)
gzip -t "${archived_backup%.bak}.uploads.tar.gz"
tar -tzf "${archived_backup%.bak}.uploads.tar.gz" > /dev/null

# Reuse the source version and password that belong to this backup.
if [ "$(git rev-parse HEAD)" != "$(cat "$work/source-commit.txt")" ]; then
    echo "Use source commit $(cat "$work/source-commit.txt"), then retry." >&2
    exit 1
fi
if [ -s secrets/db_sa_password ] && ! cmp -s secrets/db_sa_password "$work/secrets/db_sa_password"; then
    echo "The existing database has a different password. Use a fresh checkout on the replacement machine." >&2
    exit 1
fi

cp "$work/.env" .env
mkdir -p secrets
cp -Rp "$work/secrets/." secrets/

# Prepare SQL Server before importing the archived database backup.
docker volume create mssql-backups
docker compose build mssql backup
docker compose stop api backup
docker compose up -d --wait mssql
docker compose run --rm -T --no-deps --volume "$work:/recovery:ro" --entrypoint /bin/bash backup -c '
    set -euo pipefail
    backup=$(find /recovery -maxdepth 1 -type f -name "${DB_NAME}_*.bak" | sort | tail -n 1)
    test -n "$backup"
    filename=$(basename "$backup")
    cp "$backup" "/var/opt/mssql/backup/$filename"
    cp "${backup%.bak}.uploads.tar.gz" "/var/opt/mssql/backup/${filename%.bak}.uploads.tar.gz"
    chown mssql:root "/var/opt/mssql/backup/$filename"
    exec /usr/local/bin/restore.sh "$filename"
'

docker compose up -d --wait redis
docker compose exec -T redis redis-cli -e INCR products:cache-version

make up
echo "Disaster recovery completed. Run make ps to check service health."
