#!/usr/bin/env bash
set -euo pipefail
source_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work/bin"
export FAKE_CALLS="$work/calls"
cat > "$work/bin/infisical" <<'FAKE'
#!/bin/sh
printf '%s\n' "$*" >> "$FAKE_CALLS"
[ "$1" != vault ] || exit 0
key="$4"
if [ "$key" = "${FAKE_FAIL:-}" ]; then echo sensitive-provider-value >&2; exit 1; fi
case "$key" in
    Stripe__SecretKey) printf '%s\n' "${FAKE_API_KEY-sk_test_SyntheticOnly}" ;;
    Stripe__WebhookSecret) printf '%s\n' "${FAKE_WEBHOOK_SECRET-whsec_SyntheticOnly}" ;;
    Stripe__PublishableKey) printf '%s\n' "${FAKE_PUBLIC_KEY-pk_test_SyntheticOnly}" ;;
    *) exit 1 ;;
esac
FAKE
chmod +x "$work/bin/infisical"
export PATH="$work/bin:$PATH" STRIPE_SECRETS_DIR="$work/output"
export STRIPE_ENABLED=true INFISICAL_PROJECT_ID=synthetic-project
run_fetch() { sh "$source_root/scripts/infisical-stripe.sh" > "$work/result" 2>&1; }
run_fetch
previous=$(readlink "$work/output/current")
[[ -s "$work/output/current/Stripe__SecretKey" && -s "$work/output/current/Stripe__WebhookSecret" ]]
[[ $(cat "$work/output/current/Stripe__PublishableKey") == pk_test_SyntheticOnly ]]
[[ $(stat -c %a "$work/output/current/Stripe__SecretKey") == 444 ]]
for failure in provider live empty multiline public_live public_secret public_empty; do
    case "$failure" in
        provider) export FAKE_FAIL=Stripe__WebhookSecret ;;
        live) export FAKE_API_KEY=sk_live_SyntheticOnly ;;
        empty) export FAKE_WEBHOOK_SECRET='' ;;
        multiline) export FAKE_WEBHOOK_SECRET=$'whsec_one\nwhsec_two' ;;
        public_live) export FAKE_PUBLIC_KEY=pk_live_SyntheticOnly ;;
        public_secret) export FAKE_PUBLIC_KEY=sk_test_SyntheticOnly ;;
        public_empty) export FAKE_PUBLIC_KEY='' ;;
    esac
    if run_fetch; then echo "FAIL: accepted $failure Stripe settings" >&2; exit 1; fi
    [[ $(readlink "$work/output/current") == "$previous" ]]
    if grep -Eq 'sk_test_|sk_live_|pk_test_|pk_live_|whsec_|sensitive-provider-value' "$work/result"; then
        echo "FAIL: private Stripe material appeared in output" >&2; exit 1
    fi
    unset FAKE_FAIL FAKE_API_KEY FAKE_WEBHOOK_SECRET FAKE_PUBLIC_KEY
done
calls_before=$(wc -l < "$FAKE_CALLS")
STRIPE_ENABLED=false run_fetch
[[ $(wc -l < "$FAKE_CALLS") == "$calls_before" ]]
[[ ! -s "$work/output/current/Stripe__SecretKey" && ! -s "$work/output/current/Stripe__WebhookSecret" ]]
[[ -f "$work/output/current/Stripe__PublishableKey" && ! -s "$work/output/current/Stripe__PublishableKey" ]]
if STRIPE_ENABLED=yes run_fetch; then echo "FAIL: accepted invalid enable flag" >&2; exit 1; fi
echo "Stripe Bash checks passed: enabled/disabled modes, validation, failure preservation, permissions, and error redaction."
