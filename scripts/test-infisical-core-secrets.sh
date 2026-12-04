#!/usr/bin/env bash
set -euo pipefail
source_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
project="$work/project"
mkdir -p "$project/scripts" "$work/bin" "$work/ci/scripts"
cp "$source_root/scripts/infisical-core-secrets.sh" "$project/scripts/"
cp "$source_root/scripts/prepare-ci-secrets.sh" "$work/ci/scripts/"
CI=true bash "$work/ci/scripts/prepare-ci-secrets.sh" >/dev/null
export FAKE_FIXTURES="$work/ci/secrets" FAKE_CALLS="$work/calls"

cat > "$work/bin/docker" <<'FAKE'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >> "$FAKE_CALLS"
if [[ $* == *' config '* ]]; then
    cat <<'JSON'
{"services":{"infisical-core":{"environment":{"INFISICAL_DOMAIN":"https://infisical.invalid","INFISICAL_PROJECT_ID":"synthetic-project","INFISICAL_ENVIRONMENT":"dev","INFISICAL_PASSWORDS_PATH":"/passwords","INFISICAL_TLS_PATH":"/TLS-certificate","INFISICAL_DP_PATH":"/dataprotection-certificate"}}}}
JSON
    exit
fi
[[ $* == *'secrets-manager secrets get '* ]] || exit 1
key=''; folder=''; after_get=false
for argument in "$@"; do
    if [[ $after_get == true ]]; then key=$argument; after_get=false; fi
    [[ $argument != get ]] || after_get=true
    case "$argument" in --path=*) folder=${argument#--path=} ;; esac
done
if [[ $key == "${FAKE_FAIL:-}" ]]; then echo sensitive-provider-value >&2; exit 1; fi
[[ $key != "${FAKE_EMPTY:-}" ]] || exit 0
case "$folder:$key" in
    /passwords:DB_SA_PASSWORD) file=db_sa_password ;;
    /passwords:ADMIN_PASSWORD) file=admin_password ;;
    /dataprotection-certificate:certificate.pem) file=dataprotection/certificate.pem ;;
    /dataprotection-certificate:private.pem)
        file=dataprotection/private.pem
        [[ ${FAKE_MISMATCH:-false} != true ]] || file=certs/dev.key
        ;;
    /TLS-certificate:dev.crt) file=certs/dev.crt ;;
    /TLS-certificate:dev.key) file=certs/dev.key ;;
    *) exit 1 ;;
esac
cat "$FAKE_FIXTURES/$file"
FAKE
chmod +x "$work/bin/docker"
export PATH="$work/bin:$PATH"
run_fetch() { bash "$project/scripts/infisical-core-secrets.sh" > "$work/result" 2>&1; }
snapshot() { find "$project/secrets" -type f ! -name .sync.lock -exec sha256sum {} + | sort; }
assert_private_output() {
    if grep -Eq 'DisposableCI-password123|DisposableCI-admin123|sensitive-provider-value|BEGIN PRIVATE KEY' "$work/result"; then
        echo "FAIL: private material appeared in output" >&2; exit 1
    fi
}

run_fetch
assert_private_output
for file in db_sa_password admin_password dataprotection/certificate.pem dataprotection/private.pem certs/dev.crt certs/dev.key; do
    cmp -s "$FAKE_FIXTURES/$file" "$project/secrets/$file"
    [[ $(stat -c %a "$project/secrets/$file") == 444 ]]
done
[[ $(stat -c %a "$project/secrets") == 700 ]]
before=$(snapshot)
inode=$(stat -c %i "$project/secrets/db_sa_password")
run_fetch
[[ $(snapshot) == "$before" && $(stat -c %i "$project/secrets/db_sa_password") == "$inode" ]]

for failure in missing empty mismatch; do
    case "$failure" in
        missing) export FAKE_FAIL=dev.key ;;
        empty) export FAKE_EMPTY=private.pem ;;
        mismatch) export FAKE_MISMATCH=true ;;
    esac
    if run_fetch; then echo "FAIL: accepted $failure secrets" >&2; exit 1; fi
    assert_private_output
    [[ $(snapshot) == "$before" ]]
    [[ -z $(find "$project/secrets" -maxdepth 1 -name '.fetch.*' -print) ]]
    unset FAKE_FAIL FAKE_EMPTY FAKE_MISMATCH
done
if grep -Eq 'secrets (create|set|update|delete)|folders (create|update|delete)' "$FAKE_CALLS"; then
    echo "FAIL: fetch attempted an Infisical write" >&2; exit 1
fi
if CI=true bash "$work/ci/scripts/prepare-ci-secrets.sh" > "$work/result" 2>&1; then
    echo "FAIL: CI helper overwrote an existing secrets directory" >&2; exit 1
fi
echo "Core Bash checks passed: folder mapping, restoration, reuse, permissions, failure preservation, pair validation, redaction, read-only access, and CI fixture guard."
