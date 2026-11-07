#!/bin/bash
set -euo pipefail
umask 077

cd "$(dirname "${BASH_SOURCE[0]}")/.."
work=${1:?Run make disaster-backup to create an archive.}
# An explicit command-line path takes priority over the .env setting.
if [ -z "${DISASTER_BACKUP_DIR:-}" ] && [ -f .env ]; then
    source .env
fi
backup_dir=${DISASTER_BACKUP_DIR:-disaster-backup}
mkdir -p "$backup_dir"

# Make provides a temporary folder containing the exported SQL backup.
cp .env "$work/.env"
cp -Rp secrets "$work/secrets"
git rev-parse HEAD > "$work/source-commit.txt"

archive="$backup_dir/disaster_$(date +%Y%m%d_%H%M%S_%N).tar.gz"
# The archive contains passwords and private keys; only its owner can read it.
tar -czf "$archive.tmp" -C "$work" .
mv "$archive.tmp" "$archive"

echo "Disaster backup saved: $archive"
echo "Copy this archive to another computer or drive. It contains secrets."
