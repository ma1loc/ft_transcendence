#!/bin/sh
set -eu
umask 077

enabled="${STRIPE_ENABLED:-false}"
case "$enabled" in
    true|false) ;;
    *) echo "STRIPE_ENABLED must be true or false." >&2; exit 1 ;;
esac

domain="${INFISICAL_DOMAIN:-https://app.infisical.com}"
environment="${INFISICAL_ENVIRONMENT:-dev}"
secret_path="${INFISICAL_STRIPE_PATH:-/stripe}"
output_dir="${STRIPE_SECRETS_DIR:-/output}"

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

if [ "$enabled" = true ]; then
    if [ -z "${INFISICAL_PROJECT_ID:-}" ]; then
        echo "Set INFISICAL_PROJECT_ID in .env before enabling Stripe." >&2
        exit 1
    fi
    infisical vault set file --silent >/dev/null
fi

for key in Stripe__SecretKey Stripe__WebhookSecret Stripe__PublishableKey; do
    if [ "$enabled" = true ]; then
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
        case "$key" in
            Stripe__SecretKey) pattern='^sk_test_[A-Za-z0-9_]+$' ;;
            Stripe__WebhookSecret) pattern='^whsec_[A-Za-z0-9_]+$' ;;
            Stripe__PublishableKey) pattern='^pk_test_[A-Za-z0-9_]+$' ;;
        esac
        # The CLI may append a newline; reject embedded newlines and whitespace.
        value="$(cat "$staging_dir/$key")"
        if [ "$(printf '%s\n' "$value" | wc -l)" -ne 1 ] ||
            ! printf '%s\n' "$value" | LC_ALL=C grep -Eq "$pattern"; then
            echo "Invalid or empty $key in Infisical; Stripe startup stopped. Only test credentials are accepted." >&2
            exit 1
        fi
    else
        : > "$staging_dir/$key"
    fi
    chmod 444 "$staging_dir/$key"
done

# Publish a complete generation, retaining the previous files if fetching fails.
chmod 755 "$staging_dir"
previous="$(readlink "$output_dir/current" || true)"
ln -s "$(basename "$staging_dir")" "$staging_dir.link"
mv -Tf "$staging_dir.link" "$output_dir/current"
staging_dir=""
case "$previous" in
    .fetch.*)
        case "$previous" in
            */*) ;;
            *) rm -rf "$output_dir/$previous" ;;
        esac
        ;;
esac
if [ "$enabled" = true ]; then
    echo "Stripe test settings prepared from Infisical."
else
    echo "Stripe disabled (STRIPE_ENABLED=false); no Stripe credentials fetched."
fi
