#!/bin/sh

set -eu

CERT_DIR=/etc/nginx/certs
CERT_FILE="$CERT_DIR/dev.crt"
KEY_FILE="$CERT_DIR/dev.key"
HTTPS_PORT="${HTTPS_PORT:-443}"

if [ ! -s "$CERT_FILE" ] || [ ! -s "$KEY_FILE" ]; then
    echo "Missing HTTPS certificate files in $CERT_DIR. Run ./gen-secrets.sh first." >&2
    exit 1
fi

sed "s/__HTTPS_PORT__/${HTTPS_PORT}/g" /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

exec nginx -g 'daemon off;'
