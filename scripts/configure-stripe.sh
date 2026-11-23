#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [[ ! -t 0 ]]; then
    echo "Run make stripe-config in an interactive terminal; credentials are entered without echo." >&2
    exit 1
fi

config_dir="secrets/stripe"
config_file="$config_dir/tet.envs"
secret_key=""
webhook_secret=""

# Read only the two expected values. Do not execute the environment file.
if [[ -f "$config_file" ]]; then
    while IFS='=' read -r name value || [[ -n "$name" ]]; do
        case "$name" in
            Stripe__SecretKey) secret_key="$value" ;;
            Stripe__WebhookSecret) webhook_secret="$value" ;;
        esac
    done < "$config_file"
fi

read -r -s -p "Stripe test secret key (hidden; Enter keeps existing): " entered_key
printf '\n'
secret_key="${entered_key:-$secret_key}"
read -r -s -p "Webhook signing secret (hidden; Enter keeps existing): " entered_webhook
printf '\n'
webhook_secret="${entered_webhook:-$webhook_secret}"

if [[ ! "$secret_key" =~ ^sk_test_[A-Za-z0-9_]+$ ]]; then
    echo "A Stripe test secret key beginning with sk_test_ is required. Configuration was not changed." >&2
    exit 1
fi
if [[ ! "$webhook_secret" =~ ^whsec_[A-Za-z0-9_]+$ ]]; then
    echo "A webhook signing secret beginning with whsec_ is required. Configuration was not changed." >&2
    exit 1
fi

mkdir -p "$config_dir"
chmod 700 "$config_dir"
temporary_file=$(mktemp "$config_dir/.test.env.XXXXXX")
trap 'rm -f -- "$temporary_file"' EXIT
printf 'Stripe__SecretKey=%s\nStripe__WebhookSecret=%s\n' \
    "$secret_key" "$webhook_secret" > "$temporary_file"
chmod 600 "$temporary_file"
mv -- "$temporary_file" "$config_file"
echo "Saved private Stripe test configuration. Recreate the API container to load changes."
