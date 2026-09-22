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

mkdir -p secrets

gen_secret secrets/db_sa_password 32