# Data Protection setup: a beginner's guide

This guide explains the Docker key-storage and certificate-encryption changes made to this project, why they are needed, and how to test them.

## 1. What is Data Protection?

ASP.NET Core Data Protection is a framework feature that protects information against being read or changed by someone else. This app uses it through ASP.NET Core Identity for login cookies.

Think of a login cookie as a temporary entry pass:

1. You send your email and password to the API.
2. Identity checks your credentials against the user information in SQL Server.
3. The API creates a login cookie, protected using Data Protection keys.
4. Your browser stores that cookie and sends it with later requests.
5. The API uses its keys to read and validate the cookie, then performs the remaining authentication and permission checks.

The browser receives the cookie. It does not receive the secret Data Protection keys.

These keys are not your account password. They also do not encrypt your SQL database. Losing them can invalidate existing login cookies and other data protected with them, such as password-reset tokens. Your SQL user accounts and password hashes remain intact.

## 2. Why were there two warnings?

### Keys stored inside the container

The API was saving its keys in its own container filesystem. Restarting the same container normally keeps those files, but removing and replacing the container loses them.

After replacement, the API cannot read cookies protected with the lost keys. Users must log in again.

**The fix:** mount a Docker volume at the key directory. A volume stores data separately from the container, so container replacement preserves it.

### No XML encryptor configured

Data Protection saves its key ring as XML files. Without additional configuration, the secret key material in these files was not encrypted at rest.

This warning does not mean the login cookies were unencrypted. Protecting cookies and encrypting the saved server-side keys are separate operations.

**The fix:** configure a certificate to encrypt newly saved Data Protection keys. Its matching private key allows the API to decrypt them later.

## 3. What are all these files and names?

| Item | Purpose |
| --- | --- |
| Login cookie | Temporary proof of login, stored in the browser. |
| `key-*.xml` | Data Protection key files generated automatically by .NET. |
| `api-dataprotection` | Docker volume that preserves the XML key files. |
| `certificate.pem` | Certificate containing the public key used to encrypt saved Data Protection keys. |
| `private.pem` | Matching private key needed to decrypt those saved keys. Keep it secret. |
| `dp_certificate` | Compose secret name for `certificate.pem`. |
| `dp_private_key` | Compose secret name for `private.pem`. |
| `db_sa_password` | SQL Server password; unrelated to Data Protection. |

`dp` means **Data Protection**. `db` means **database**.

The certificate/private-key pair is separate from the Data Protection keys. .NET generates and rotates Data Protection keys automatically. Our script generates the certificate pair once and reuses it.

This certificate also has a separate purpose from the HTTPS certificate used by Nginx. It does not need a public certificate authority or a real domain name for this setup.

## 4. Exactly what changed?

### `gen-secrets.sh`: create the certificate pair when missing

The new block is at the **bottom** of [gen-secrets.sh](../gen-secrets.sh), after the existing SQL password and HTTPS certificate handling.

It uses these paths on your computer:

```text
secrets/dataprotection/certificate.pem
secrets/dataprotection/private.pem
```

The conditions work like this:

```sh
if [ -s "$DP_CERT_FILE" ] && [ -s "$DP_KEY_FILE" ]; then
    # Both files exist and contain data: reuse them.
elif [ -e "$DP_CERT_FILE" ] || [ -e "$DP_KEY_FILE" ]; then
    # Something exists, but the pair is incomplete: stop.
else
    # Neither file exists: generate the pair.
fi
```

| Shell syntax | Meaning |
| --- | --- |
| `-s` | File exists and is not empty. |
| `-e` | File exists, even if empty. |
| `&&` | AND: both conditions must be true. |
| `||` | OR: at least one condition must be true. |
| `elif` | Otherwise, check another condition. |
| `>&2` | Send a message to the error output. |
| `exit 1` | Stop the script and report failure. |

The script stops for an incomplete pair because replacing the original private key could make existing encrypted Data Protection keys unreadable. File-size checks do not verify that an existing pair is valid or matches; loading it in .NET provides additional validation.

The OpenSSL command creates a self-signed RSA certificate:

| Option | Meaning |
| --- | --- |
| `req -x509` | Create a self-signed certificate. |
| `-newkey rsa:3072` | Generate a new 3072-bit RSA key. |
| `-sha256` | Sign the certificate using SHA-256. |
| `-nodes` | Leave the private-key file without a password in this minimal setup. |
| `-days 3650` | Give the certificate approximately ten years of validity. |
| `-subj "/CN=SouqCraft-DataProtection"` | Give the certificate an identifying name. |
| `-out` / `-keyout` | Choose where the certificate and private key are saved. |

Do not regenerate this pair on every startup. Later certificate rotation should be planned so that old saved keys remain decryptable.

The existing `--regenerate-certs` argument still regenerates only the HTTPS development certificate. It does not replace the Data Protection pair.

### `docker-compose.yml`: preserve keys and mount secrets

[docker-compose.yml](../docker-compose.yml) now mounts this volume into the API:

```yaml
volumes:
  - api-dataprotection:/home/app/.aspnet/DataProtection-Keys
```

The left side is the volume name in Compose. The right side is the directory inside the API container. Compose usually prefixes the actual Docker volume name with the project name.

The API also receives two secrets:

| Host file | File visible inside the API |
| --- | --- |
| `secrets/dataprotection/certificate.pem` | `/run/secrets/dp_certificate` |
| `secrets/dataprotection/private.pem` | `/run/secrets/dp_private_key` |

Compose grants access to these files to the API service. It does not automatically encrypt the source files on your computer.

### `backend/API/Dockerfile`: prepare the directory permissions

The [Dockerfile](../backend/API/Dockerfile) already runs the API as `USER $APP_UID`. Inspection of the running image confirmed user `app`, ID `1654`, with home directory `/home/app`. Microsoft supplies the `APP_UID` variable in this .NET image.

The new block runs before switching to that user:

```dockerfile
RUN mkdir -p /home/app/.aspnet/DataProtection-Keys \
    && chown "$APP_UID" /home/app/.aspnet/DataProtection-Keys \
    && chmod 700 /home/app/.aspnet/DataProtection-Keys
```

- `mkdir -p` creates the directory if needed.
- `chown` makes the API user its owner.
- `chmod 700` gives that owner read, write, and directory-access permissions; other ordinary users get no access.

Identity can normally create its key folder inside the app user's writable home directory. A volume changes the situation: Docker mounts the directory before the API starts, and a fresh directory may otherwise belong to `root`.

For a new empty volume, Docker uses the prepared image directory to initialize it. This lets the API write keys without running as root. An existing nonempty volume with incorrect ownership may need its permissions corrected separately; rebuilding the image does not repair it automatically.

### `backend/API/Program.cs`: enable encryption with the certificate

[Program.cs](../backend/API/Program.cs) now imports:

```csharp
using Microsoft.AspNetCore.DataProtection;
using System.Security.Cryptography.X509Certificates;
```

These imports make the configuration methods and certificate types available by their short names. Identity already uses Data Protection; the imports do not activate it.

After creating the builder, the API loads the mounted files and configures encryption:

```csharp
var certificate = X509Certificate2.CreateFromPemFile(
    "/run/secrets/dp_certificate",
    "/run/secrets/dp_private_key");

builder.Services.AddDataProtection()
    .ProtectKeysWithCertificate(certificate);
```

Merely mounting certificate files would not tell .NET to use them. This configuration is the instruction to encrypt newly persisted keys with that certificate.

There is no custom storage-path configuration. .NET continues using the existing default path, `/home/app/.aspnet/DataProtection-Keys`, which Compose now mounts to a volume.

No extra NuGet package was added. No Makefile change was needed.

## 5. Why are the certificate files readable with `444`?

There are two different permission settings:

| Location | Permissions | Reason |
| --- | --- | --- |
| Host directory `secrets/dataprotection` | `700` | Only its owner can normally access its contents. |
| Certificate and private-key files | `444` | The API's non-root user can read the individually mounted secret files. |
| API key directory | `700`, owned by `app` | The API can read and write its saved Data Protection keys. |

On the host, other ordinary users cannot traverse the protected parent directory just because a file inside is readable. Docker mounts the individual files into the API at another path where its user can read them.

The private-key file is not itself password-encrypted in this minimal setup. Host access restrictions matter. If someone obtains both the encrypted XML keys and the private key, they can decrypt the saved keys. The `secrets/` directory is already excluded from Git.

## 6. What happens when I run `make up`?

```mermaid
flowchart TD
    A[make up] --> B[gen-secrets.sh]
    B --> C{Certificate pair exists?}
    C -->|Both nonempty| D[Reuse existing pair]
    C -->|Neither exists| E[Generate pair once]
    C -->|Incomplete| F[Stop with an error]
    D --> G[Build and start containers]
    E --> G
    G --> H[API loads certificate and private key]
    H --> I[Data Protection reads existing keys or generates keys when needed]
    I --> J[Newly saved keys are encrypted and stored in the volume]
```

The script runs each time because the existing Makefile already has `up: secrets`. Running the script repeatedly does not mean generating a new certificate repeatedly.

At runtime, Data Protection uses keys in memory to protect and read cookies. The certificate protects the saved key material, so the API can recover those keys after another container starts.

## 7. How to start and test it

Run these commands from the project root.

### Start and check health

```bash
make up
docker compose ps
docker compose logs api
```

The API should become healthy. Check for certificate-loading errors, permission errors, and Data Protection warnings.

This configuration expects the certificate files at the Docker paths whenever the API starts. Running directly with `dotnet run` would require adjusting those paths or configuration.

### Check persistence and decryption after replacement

1. Open the application and log in.
2. Confirm an account page or protected request works.
3. Replace only the API container:

   ```bash
   docker compose up -d --force-recreate --no-deps api
   ```

4. Wait until `docker compose ps` shows the API is healthy.
5. Refresh the browser and check the protected page again.

Expected result: your existing login still works. This checks that the new API process can recover and use the saved keys. Switching from the old container-only storage to the volume may require one initial login again.

### Check saved encryption without printing secret contents

```bash
docker compose exec api sh -c \
  'grep -l "<encryptedSecret" /home/app/.aspnet/DataProtection-Keys/key-*.xml'
```

Expected result: one or more key filenames. `-l` prints matching filenames only. An `encryptedSecret` element indicates encrypted key material in that file.

If nothing matches, inspect the logs and confirm whether the directory contains newly generated keys. Existing plaintext keys are not automatically rewritten when certificate encryption is enabled. Do not delete them just to force a successful check. Seeing one encrypted file also does not prove all older files are encrypted.

### Checks already completed during implementation

- API build passed with zero warnings and zero errors.
- Compose configuration and shell syntax checks passed.
- Tests using temporary files confirmed certificate generation, a matching public/private pair, permissions, reuse on later runs, preservation during HTTPS certificate regeneration, and refusal to overwrite an incomplete pair.
- The frontend Docker build was rerun successfully after the reported TLS build failure. No frontend files were changed for that issue.

These checks do not replace the browser login/recreation test above.

## 8. What must I preserve?

Keep the Data Protection volume, certificate, and private key across deployments. A SQL database backup alone does not include this separate volume or the certificate files. Back them up securely and retain the material needed to decrypt restored keys.

| Command | Effect on this setup |
| --- | --- |
| `make up` | Reuses existing secrets and the key volume. |
| `make down` / `make clean` | Stops/removes containers but preserves the named volume and secret files. |
| `docker compose down -v` | Deletes the ordinary named Data Protection volume. |
| `make fclean` | Deletes volumes and removes `secrets/`. |
| `make re` | Runs `fclean`, then starts again with new secrets and storage. |

Do not use the destructive cleanup commands when you intend to preserve login continuity without first arranging recovery. Losing a key or the private key needed to decrypt it makes the corresponding protected data unreadable.

Data Protection normally rotates its own active keys every 90 days and keeps older keys available to read existing protected data. A certificate's validity period and a cookie's expiry are separate from that key lifetime. This setup does not automate certificate rotation.

## References

- [Microsoft: Data Protection defaults, persistence, and key lifetime](https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/configuration/default-settings?view=aspnetcore-10.0)
- [Microsoft: certificate encryption and rotation configuration](https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/configuration/overview?view=aspnetcore-10.0)
- [Microsoft: loading a PEM certificate and private key](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.x509certificates.x509certificate2.createfrompemfile?view=net-10.0)
- [Docker: volumes](https://docs.docker.com/engine/storage/volumes/)
- [Docker: Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/)
