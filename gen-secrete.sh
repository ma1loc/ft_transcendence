#!/bin/sh

set -e
    
. ./.env

gen_secret() {
    file=$1
    size=$2
    if [ -s $file ]
    then
        echo "File $file already exists"
    else
        head -c $size /dev/urandom | base64 | cut -c 1-$size | tr -d '\n' > $file || return 1
        chmod 644 $file
        echo "Generated secret $file"
    fi
}

gen_connection_string() {
    file=$1
    password=$(cat secrets/db_sa_password)
    printf 'Server=%s;Database=%s;User Id=%s;Password=%s;TrustServerCertificate=True' \
        "$DB_SERVER" "$DB_NAME" "$DB_USER" "$password" > $file
    chmod 644 $file
    echo "Generated secret $file"
}

mkdir -p secrets
gen_secret secrets/db_password 32
gen_secret secrets/db_sa_password 32
gen_connection_string secrets/connection_string