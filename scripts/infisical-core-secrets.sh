#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$(dirname "${BASH_SOURCE[0]}")/.."
fail() { printf '%s\n' "$*" >&2; exit 1; }
[[ $# == 0 ]] || fail "Usage: bash scripts/infisical-core-secrets.sh (fetch existing Infisical secrets only)"
for command in docker jq openssl flock; do
    command -v "$command" >/dev/null || fail "Required command is missing: $command"
done

output_dir="$PWD/secrets"
mkdir -p "$output_dir"
chmod 700 "$output_dir"
# Serialize local fetches; the OS releases the lock when its holders exit.
# Keep the empty file in place so every fetcher locks the same file.
exec 9>"$output_dir/.sync.lock"
flock 9
staging_dir=$(mktemp -d "$output_dir/.fetch.XXXXXX")
trap 'rm -rf -- "$staging_dir"' EXIT

# Compose resolves .env without executing it as shell code.
configuration=$(docker compose --profile tools config --format json 2>/dev/null) ||
    fail "Cannot read Compose configuration. Run make env and check .env."
setting() {
    jq -er --arg name "$1" '.services["infisical-core"].environment[$name] | select(type == "string" and length > 0)' \
        <<< "$configuration" 2>/dev/null || fail "Missing configuration: $1"
}
domain=$(setting INFISICAL_DOMAIN)
project=$(setting INFISICAL_PROJECT_ID)
environment=$(setting INFISICAL_ENVIRONMENT)
password_path=$(setting INFISICAL_PASSWORDS_PATH)
tls_path=$(setting INFISICAL_TLS_PATH)
dp_path=$(setting INFISICAL_DP_PATH)
cli=(docker compose run --rm -T --no-deps infisical-core)
common=("--domain=$domain" "--projectId=$project" "--env=$environment" --silent)

keys=(DB_SA_PASSWORD ADMIN_PASSWORD certificate.pem private.pem dev.crt dev.key)
paths=("$password_path" "$password_path" "$dp_path" "$dp_path" "$tls_path" "$tls_path")
files=(db_sa_password admin_password dataprotection/certificate.pem dataprotection/private.pem certs/dev.crt certs/dev.key)

# Fetch and validate the entire set before changing any runtime file.
for index in "${!keys[@]}"; do
    key=${keys[$index]}
    file="$staging_dir/${files[$index]}"
    mkdir -p "$(dirname "$file")"
    if ! "${cli[@]}" secrets-manager secrets get "$key" "${common[@]}" \
        "--path=${paths[$index]}" --include-imports=false --secret-overriding=false \
        --expand=false --plain > "$file" 2>/dev/null; then
        fail "Cannot fetch $key from $environment:${paths[$index]}. Check the entry, read access, and Infisical login. Existing runtime files were preserved."
    fi
    LC_ALL=C grep -q '[^[:space:]]' "$file" ||
        fail "$key is empty in ${paths[$index]}. Existing runtime files were preserved."
    if [[ $key == *_PASSWORD ]]; then
        value=$(< "$file")
        [[ $value != *$'\n'* && $value != *$'\r'* ]] || fail "$key must contain a single password."
        printf '%s' "$value" > "$file"
        unset value
    fi
done

for pair in dataprotection certs; do
    if [[ $pair == dataprotection ]]; then
        cert=certificate.pem; key=private.pem
    else
        cert=dev.crt; key=dev.key
    fi
    certificate_public=$(openssl x509 -in "$staging_dir/$pair/$cert" -pubkey -noout 2>/dev/null) ||
        fail "Invalid certificate in $pair; existing runtime files were preserved."
    private_public=$(openssl pkey -in "$staging_dir/$pair/$key" -passin pass: -pubout 2>/dev/null) ||
        fail "Invalid private key in $pair; existing runtime files were preserved."
    [[ $certificate_public == "$private_public" ]] ||
        fail "Certificate/private key mismatch in $pair; existing runtime files were preserved."
done

mkdir -p "$output_dir/certs" "$output_dir/dataprotection"
chmod 700 "$output_dir/certs" "$output_dir/dataprotection"
for index in "${!keys[@]}"; do
    file=${files[$index]}
    if ! cmp -s "$staging_dir/$file" "$output_dir/$file"; then
        chmod 444 "$staging_dir/$file"
        mv -f -- "$staging_dir/$file" "$output_dir/$file"
    fi
    chmod 444 "$output_dir/$file"
    printf '%s: fetched into secrets/%s\n' "${keys[$index]}" "$file"
done
