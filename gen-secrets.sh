#!/bin/sh

set -e

PASSWORD_FILE="secrets/db_sa_password"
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