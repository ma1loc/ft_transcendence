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
mkdir -p "$backup_dir"

# Create a fresh SQL backup, then export it from the Docker volume.
docker compose run --rm --no-deps --entrypoint /usr/local/bin/backup.sh backup
docker compose run --rm -T --no-deps --entrypoint /bin/bash backup -c '
    set -euo pipefail
    backup=$(find /var/opt/mssql/backup -maxdepth 1 -type f -name "${DB_NAME}_*.bak" | sort | tail -n 1)
    test -n "$backup"
    filename=$(basename "$backup")
    tar -C /var/opt/mssql/backup -cf - "$filename" "${filename%.bak}.uploads.tar.gz"
' | tar --no-same-owner -xf - -C "$work"

# Include the configuration needed to recover on another machine.
cp .env "$work/.env"
cp -Rp secrets "$work/secrets"
git rev-parse HEAD > "$work/source-commit.txt"

archive="$backup_dir/disaster_$(date +%Y%m%d_%H%M%S_%N).tar.gz"
# The archive contains passwords and private keys; only its owner can read it.
tar -czf "$archive.tmp" -C "$work" .
mv "$archive.tmp" "$archive"

echo "Disaster backup saved: $archive"
echo "Copy this archive to another computer or drive. It contains secrets."
