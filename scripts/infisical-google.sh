#!/bin/sh
set -eu
umask 077

domain="${INFISICAL_DOMAIN:-https://app.infisical.com}"
mode="${1:-fetch}"

case "$mode" in
    login|login-force)
        infisical vault set file --silent >/dev/null
        if [ "$mode" = login ] &&
            infisical login status --domain="$domain" --silent >/dev/null 2>&1; then
            echo "Infisical login is already available."
            exit 0
        fi
        if [ ! -t 0 ]; then
            echo "Infisical login is required. Run make infisical-login from a terminal." >&2
            exit 1
        fi
        echo "Sign in to Infisical and select the organization containing souqCraft."
        exec infisical login --domain="$domain"
        ;;
    fetch) ;;
    *)
        echo "Usage: infisical-google.sh [login|login-force|fetch]" >&2
        exit 1
        ;;
esac

if [ -z "${INFISICAL_PROJECT_ID:-}" ]; then
    echo "Set INFISICAL_PROJECT_ID in .env to the souqCraft project ID." >&2
    exit 1
fi

environment="${INFISICAL_ENVIRONMENT:-dev}"
secret_path="${INFISICAL_GOOGLE_PATH:-/google-auth}"
output_dir="${GOOGLE_SECRETS_DIR:-/output}"

# File-based login credentials live in the dedicated authentication volume.
infisical vault set file --silent >/dev/null
mkdir -p "$output_dir"
chmod 755 "$output_dir"
staging_dir="$(mktemp -d "$output_dir/.fetch.XXXXXX")"
cleanup() {
    if [ -n "$staging_dir" ]; then
        rm -rf "$staging_dir"
        rm -f "$staging_dir.link"
    fi
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

for key in GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET FRONTEND_AUTH_CALLBACK_URL; do
    if ! infisical secrets-manager secrets get "$key" \
        --domain="$domain" \
        --projectId="$INFISICAL_PROJECT_ID" \
        --env="$environment" \
        --path="$secret_path" \
        --include-imports=false \
        --secret-overriding=false \
        --expand=false \
        --plain --silent > "$staging_dir/$key" 2>/dev/null; then
        echo "Cannot retrieve $key from Infisical ($environment:$secret_path). Check access/settings and run make infisical-login if needed." >&2
        exit 1
    fi
    if ! LC_ALL=C grep -q '[^[:space:]]' "$staging_dir/$key"; then
        echo "Infisical setting $key is missing or empty; Google OAuth startup stopped." >&2
        exit 1
    fi
    chmod 444 "$staging_dir/$key"
done

# Publish the complete set at once. The API mounts only this runtime volume.
chmod 755 "$staging_dir"
previous="$(readlink "$output_dir/current" || true)"
ln -s "$(basename "$staging_dir")" "$staging_dir.link"
mv -Tf "$staging_dir.link" "$output_dir/current"
staging_dir=""

case "$previous" in
    .fetch.*)
        # Only remove a previous generation created directly in this volume.
        case "$previous" in
            */*) ;;
            *) rm -rf "$output_dir/$previous" ;;
        esac
        ;;
esac
echo "Google OAuth settings prepared from Infisical."
