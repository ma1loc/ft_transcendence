#!/bin/sh

set -e

gen_secret() {
    file="$1"
    size="$2"

    if [ -s "$file" ]; then
        echo "File $file already exists"
        return
    fi

    mkdir -p "$(dirname "$file")"

    head -c "$size" /dev/urandom \
        | base64 \
        | cut -c "1-$size" \
        | tr -d '\n' > "$file"

    chmod 644 "$file"

    echo "Generated secret $file"
}

load_env_file() {
    if [ -f .env ]; then
        set -a
        . ./.env
        set +a
    fi
}

mkdir -p secrets

gen_secret secrets/db_sa_password 32

load_env_file

db_server="${DB_SERVER:-mssql,1433}"
db_name="${DB_NAME:-Ecommerce}"
db_user="${DB_USER:-sa}"
db_password="$(cat secrets/db_sa_password)"

printf 'Server=%s;Database=%s;User Id=%s;Password=%s;TrustServerCertificate=True;Encrypt=False;\n' \
    "$db_server" "$db_name" "$db_user" "$db_password" > secrets/connection_string

chmod 644 secrets/connection_string

echo "Generated secret secrets/connection_string"