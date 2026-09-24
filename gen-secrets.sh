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

install_mkcert() {
    install_dir="$HOME/.local/bin"
    export PATH="$install_dir:$PATH"

    if command -v mkcert >/dev/null 2>&1; then
        return
    fi

    platform=$(uname -s | tr '[:upper:]' '[:lower:]')
    architecture=$(uname -m)

    case "$architecture" in
        x86_64) architecture=amd64 ;;
        aarch64|arm64) architecture=arm64 ;;
        *)
            echo "Unsupported mkcert architecture: $architecture" >&2
            exit 1
            ;;
    esac

    case "$platform" in
        linux|darwin) ;;
        *)
            echo "Unsupported mkcert operating system: $platform" >&2
            exit 1
            ;;
    esac

    command -v curl >/dev/null 2>&1 || {
        echo "curl is required to install mkcert" >&2
        exit 1
    }

    mkdir -p "$install_dir"
    curl --fail --silent --show-error --location \
        "https://github.com/FiloSottile/mkcert/releases/latest/download/mkcert-v1.4.4-$platform-$architecture" \
        --output "$install_dir/mkcert"
    chmod +x "$install_dir/mkcert"
    export PATH="$install_dir:$PATH"
    echo "Installed mkcert in $install_dir"
}

install_mkcert
mkcert -install

mkdir -p secrets/certs
mkcert \
    -cert-file secrets/certs/dev.crt \
    -key-file secrets/certs/dev.key \
    localhost 127.0.0.1 ::1