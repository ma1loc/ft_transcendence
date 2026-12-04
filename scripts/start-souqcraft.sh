#!/usr/bin/env bash
set -euo pipefail

configuration=$(docker compose config --format json)
if ! jq -e '
    .services.api.environment.ASPNETCORE_ENVIRONMENT == "Development" and
    .services["stripe-secrets"].environment.STRIPE_ENABLED == "true"
' <<< "$configuration" >/dev/null; then
    docker compose --profile stripe-listener stop stripe-cli
    exec docker compose up -d --build
fi

stripe_cli=(docker compose run --rm --no-deps --entrypoint /bin/stripe)
probe=("${stripe_cli[@]}" -T stripe-cli listen --print-secret)
if probe_result=$("${probe[@]}" 2>&1); then
    exec docker compose --profile stripe-listener up -d --build
fi

case "$probe_result" in
    *"not configured API keys"*|*"api_key_expired"*|*"invalid_api_key"*|*"session has expired"*)
        echo "Stripe CLI authorization is required for local webhooks."
        if [[ -t 0 && -t 1 ]]; then
            if "${stripe_cli[@]}" stripe-cli login &&
                "${probe[@]}" >/dev/null 2>&1; then
                exec docker compose --profile stripe-listener up -d --build
            fi
        fi
        echo "Run make stripe-login, then make up to start the listener."
        ;;
    *)
        echo "Could not verify Stripe CLI access. Check the connection to Stripe and try make up again." >&2
        ;;
esac

echo "Skipping automatic Stripe listener startup."
exec docker compose up -d --build
