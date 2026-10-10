#!/bin/sh

set -e

regenerate_certificates=0

usage() {
    printf '%s\n' \
        "Usage: ./${0##*/} [--regenerate-certs]" \
        "" \
        "Creates missing local secrets and HTTPS development certificates." \
        "Existing certificates are kept unless --regenerate-certs is provided."
}

fail() {
    printf 'Error: %s\n' "$*" >&2
    exit 1
}

while [ "$#" -gt 0 ]; do
    case "$1" in
        --regenerate-certs)
            regenerate_certificates=1
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            fail "Unknown option '$1'. Run ./${0##*/} --help for usage."
            ;;
    esac
    shift
done

gen_secret() {
    file="$1"
    size="$2"

    if [ -s "$file" ]; then
        echo "File $file already exists"
        return
    fi

    mkdir -p "$(dirname "$file")" \
        || fail "Could not create the directory for $file."

    if ! head -c "$size" /dev/urandom \
        | base64 \
        | cut -c "1-$size" \
        | tr -d '\n' > "$file"; then
        fail "Could not generate $file."
    fi

    # Guarantee the SQL Server password has all four character classes.
    random_value=$(cat "$file")
    printf 'Aa1!%s' "$random_value" > "$file"
    [ -s "$file" ] || fail "Generated secret $file is empty."
    chmod 600 "$file" || fail "Could not set permissions on $file."

    echo "Generated secret $file"
}

mkdir -p secrets || fail "Could not create the secrets directory."

gen_secret secrets/db_sa_password 32

certificate_file="secrets/certs/dev.crt"
key_file="secrets/certs/dev.key"

if [ "$regenerate_certificates" -eq 0 ] \
    && [ -s "$certificate_file" ] \
    && [ -s "$key_file" ]; then
    echo "Certificate files already exist; keeping them"
    echo "Run ./${0##*/} --regenerate-certs to replace them"
else
    if [ "$regenerate_certificates" -eq 1 ]; then
        echo "Explicit certificate regeneration requested"
    else
        echo "Certificate files are missing or incomplete; generating them"
    fi

    command -v openssl >/dev/null 2>&1 \
        || fail "openssl is required to generate development certificates."

    mkdir -p secrets/certs \
        || fail "Could not create the certificate directory secrets/certs."

    # Self-signed development TLS works without sudo or a system trust-store install.
    if ! openssl req -x509 -newkey rsa:2048 -sha256 -nodes \
        -days 365 \
        -subj "/CN=localhost" \
        -addext "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:::1" \
        -out "$certificate_file" \
        -keyout "$key_file"; then
        fail "openssl could not generate the HTTPS development certificate."
    fi

    [ -s "$certificate_file" ] \
        || fail "openssl did not create a non-empty certificate file."
    [ -s "$key_file" ] \
        || fail "openssl did not create a non-empty private key file."

    chmod 644 "$certificate_file" \
        || fail "Could not set permissions on $certificate_file."
    chmod 600 "$key_file" \
        || fail "Could not secure the private key $key_file."

    echo "Generated certificate $certificate_file"
    echo "Generated private key $key_file"
    echo "Self-signed development certificate: accept it in your browser or use curl --cacert $certificate_file"
fi
