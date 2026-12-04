#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "${BASH_SOURCE[0]}")/.."
[[ ${CI:-} == true && ! -e secrets ]] || {
    echo "CI fixtures require CI=true and a fresh checkout without secrets/." >&2
    exit 1
}
mkdir -p secrets/certs secrets/dataprotection
printf '%s' 'DisposableCI-password123!' > secrets/db_sa_password
printf '%s' 'DisposableCI-admin123!' > secrets/admin_password
openssl req -x509 -newkey rsa:2048 -sha256 -nodes -days 1 -subj /CN=localhost \
    -out secrets/certs/dev.crt -keyout secrets/certs/dev.key >/dev/null 2>&1
openssl req -x509 -newkey rsa:2048 -sha256 -nodes -days 1 -subj /CN=DisposableCI \
    -out secrets/dataprotection/certificate.pem -keyout secrets/dataprotection/private.pem >/dev/null 2>&1
chmod 700 secrets secrets/certs secrets/dataprotection
chmod 444 secrets/db_sa_password secrets/admin_password secrets/certs/* secrets/dataprotection/*
echo "Prepared disposable CI build fixtures; Infisical was not accessed."
