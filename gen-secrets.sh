#!/bin/sh

set -e

PASSWORD_FILE="secrets/db_sa_password"
ADMIN_PASSWORD_FILE="secrets/admin_password"
CERT_FILE="secrets/certs/dev.crt"
KEY_FILE="secrets/certs/dev.key"

mkdir -p secrets/certs

# Generate SQL Server password if missing
if [ ! -s "$PASSWORD_FILE" ]; then
    RANDOM_PASSWORD="$(
        printf '%s%s%s%s%s' \
            "$(tr -dc 'A-Z' < /dev/urandom | head -c 1)" \
            "$(tr -dc 'a-z' < /dev/urandom | head -c 1)" \
            "$(tr -dc '0-9' < /dev/urandom | head -c 1)" \
            "$(tr -dc '!@#$%^&*' < /dev/urandom | head -c 1)" \
            "$(tr -dc 'A-Za-z0-9!@#$%^&*' < /dev/urandom | head -c 28)"
    )"

    printf '%s' "$RANDOM_PASSWORD" > "$PASSWORD_FILE"

    chmod 644 "$PASSWORD_FILE"

    echo "Generated SQL Server password"
else
    echo "SQL Server password already exists"
fi

# Generate owner admin password if missing
if [ ! -s "$ADMIN_PASSWORD_FILE" ]; then
    RANDOM_PASSWORD="$(
        printf '%s%s%s%s%s' \
            "$(tr -dc 'A-Z' < /dev/urandom | head -c 1)" \
            "$(tr -dc 'a-z' < /dev/urandom | head -c 1)" \
            "$(tr -dc '0-9' < /dev/urandom | head -c 1)" \
            "$(tr -dc '!@#$%^&*' < /dev/urandom | head -c 1)" \
            "$(tr -dc 'A-Za-z0-9!@#$%^&*' < /dev/urandom | head -c 6)"
    )"

    printf '%s' "$RANDOM_PASSWORD" > "$ADMIN_PASSWORD_FILE"

    chmod 644 "$ADMIN_PASSWORD_FILE"

    echo "Generated owner admin password"
else
    echo "Owner admin password already exists"
fi

# Regenerate certificate if requested
if [ "$1" = "--regenerate-certs" ]; then
    rm -f "$CERT_FILE" "$KEY_FILE"
    echo "Old certificate removed"
fi

# Generate HTTPS certificate if missing
if [ ! -s "$CERT_FILE" ] || [ ! -s "$KEY_FILE" ]; then

    command -v openssl >/dev/null 2>&1 || {
        echo "Error: openssl is not installed"
        exit 1
    }

    openssl req \
        -x509 \
        -newkey rsa:2048 \
        -sha256 \
        -nodes \
        -days 365 \
        -subj "/CN=localhost" \
        -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" \
        -out "$CERT_FILE" \
        -keyout "$KEY_FILE"

    chmod 644 "$CERT_FILE"
    chmod 644 "$KEY_FILE"

    echo "Generated HTTPS development certificate"
else
    echo "HTTPS certificate already exists"
fi

# Certificate used to encrypt saved Data Protection keys.
DP_CERT_FILE="secrets/dataprotection/certificate.pem"
DP_KEY_FILE="secrets/dataprotection/private.pem"

mkdir -p secrets/dataprotection
chmod 700 secrets/dataprotection

if [ -s "$DP_CERT_FILE" ] && [ -s "$DP_KEY_FILE" ]; then
    echo "Data Protection certificate already exists"

elif [ -e "$DP_CERT_FILE" ] || [ -e "$DP_KEY_FILE" ]; then
    echo "Error: Data Protection certificate files are incomplete. Restore the original pair." >&2
    exit 1

else
    command -v openssl >/dev/null 2>&1 || {
        echo "Error: openssl is not installed"
        exit 1
    }

    openssl req \
        -x509 \
        -newkey rsa:3072 \
        -sha256 \
        -nodes \
        -days 3650 \
        -subj "/CN=SouqCraft-DataProtection" \
        -out "$DP_CERT_FILE" \
        -keyout "$DP_KEY_FILE"

    echo "Generated Data Protection certificate"
fi

# The API reads these mounted files; the parent directory protects them on the host.
chmod 444 "$DP_CERT_FILE" "$DP_KEY_FILE"

# Stripe issues these credentials; generate only an empty runtime configuration.
# Preserve existing values across repeated setup and container rebuilds.
(
    umask 077
    mkdir -p secrets/stripe
    chmod 700 secrets/stripe
    if [ ! -e secrets/stripe/test.env ]; then
        printf 'Stripe__SecretKey=\nStripe__WebhookSecret=\n' > secrets/stripe/test.env
        echo "Prepared Stripe test configuration; run make stripe-config to set credentials"
    fi
    chmod 600 secrets/stripe/test.env
)
