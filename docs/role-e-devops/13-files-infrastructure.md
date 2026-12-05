# File references — Infrastructure and automation

[Presentation](../ROLE_E_PRESENTATION.md) · [Attribution and timeline](12-evidence-and-timeline.md)

This catalog contains **33 paths** from the selected contribution history. Each path has its own explanation and commit references. `A` = added, `M` = modified, `D` = deleted, `R` = combined merge-resolution evidence. An operation describes the historical diff, not proof of sole original authorship.

The purpose describes the reviewed current file when it exists. Shared files include later team changes. Historical absence does not mean you personally deleted the path: consult the listed operations. Generated/scaffold imports and broad integration work are identified explicitly.

Related catalogs: [Infrastructure](13-files-infrastructure.md), [Backend](14-files-backend.md), [Frontend](15-files-frontend.md), [Documentation](16-files-documentation.md), [History](17-files-history.md).

<a id="file-001"></a>
## `.dockerignore`

Excludes repository/runtime material from root-context Docker builds, including secrets and recovery artifacts; this reduces accidental build-context inclusion.

**Source:** [.dockerignore](../../.dockerignore) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`.

<a id="file-002"></a>
## `.env.development.example`

Shared non-secret local configuration: Development API, ports 8081/8443, Infisical dev folders, database coordinates, Stripe flag, and backup settings. Make copies it when .env is absent or development is selected.

**Source:** [.env.development.example](../../.env.development.example) · **Deep explanation:** [Commands](03-environments-and-commands.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [23f804e0](12-evidence-and-timeline.md#commit-23f804e0) `A`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`.

<a id="file-004"></a>
## `.env.production.example`

Production-oriented configuration: API Production mode, standard web ports, Infisical prod folders, and backup settings. It still enables test-mode Stripe; it is configuration rather than proof of cloud deployment.

**Source:** [.env.production.example](../../.env.production.example) · **Deep explanation:** [Commands](03-environments-and-commands.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [23f804e0](12-evidence-and-timeline.md#commit-23f804e0) `A`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`.

<a id="file-005"></a>
## `.github/workflows/build.yml`

Defines separate source-build and Docker/Compose jobs, PR/main triggers, temporary main merge, synthetic provisioning tests, CI fixtures, configuration checks, and selected image builds.

**Source:** [.github/workflows/build.yml](../../.github/workflows/build.yml) · **Deep explanation:** [Ci and collaboration](06-ci-and-collaboration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [df6f5ac7](12-evidence-and-timeline.md#commit-df6f5ac7) `M`, [31f98f40](12-evidence-and-timeline.md#commit-31f98f40) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `M`, [23f804e0](12-evidence-and-timeline.md#commit-23f804e0) `M`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`, [2f32925f](12-evidence-and-timeline.md#commit-2f32925f) `M`.

<a id="file-006"></a>
## `.github/workflows/discord-pr.yml`

Posts PR/review event messages using a GitHub Actions Discord webhook secret. Its presence establishes automation code, not confirmed delivery or required-review rules.

**Source:** [.github/workflows/discord-pr.yml](../../.github/workflows/discord-pr.yml) · **Deep explanation:** [Ci and collaboration](06-ci-and-collaboration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [08bfee82](12-evidence-and-timeline.md#commit-08bfee82) `A`, [172baba9](12-evidence-and-timeline.md#commit-172baba9) `M`, [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `M`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `M`.

<a id="file-007"></a>
## `.gitignore`

Keeps local environment files, credentials, generated recovery material, and other local artifacts outside ordinary Git tracking. Ignore rules do not remove secrets already committed in history.

**Source:** [.gitignore](../../.gitignore) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `M`, [cc826d6f](12-evidence-and-timeline.md#commit-cc826d6f) `M`, [d144c9d7](12-evidence-and-timeline.md#commit-d144c9d7) `R`, [9705cd9d](12-evidence-and-timeline.md#commit-9705cd9d) `R`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`, [4dc0ff8f](12-evidence-and-timeline.md#commit-4dc0ff8f) `M`.

<a id="file-008"></a>
## `Makefile`

Provides startup/environment/secrets, rebuild, status, Stripe, SQL backup/restore, disaster archive, and cleanup targets. Dependency ordering prepares configuration before normal startup; cleanup targets have different data-removal scopes.

**Source:** [Makefile](../../Makefile) · **Deep explanation:** [Commands](03-environments-and-commands.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `M`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [2a17d4d6](12-evidence-and-timeline.md#commit-2a17d4d6) `M`, [a41358a4](12-evidence-and-timeline.md#commit-a41358a4) `M`, [2e8bef74](12-evidence-and-timeline.md#commit-2e8bef74) `M`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `M`, [23f804e0](12-evidence-and-timeline.md#commit-23f804e0) `M`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`.

<a id="file-010"></a>
## `README.md`

Project entry point with setup, architecture, operating commands, environment/secret integration, and feature documentation links. Your history records ongoing deployment and handoff updates.

**Source:** [README.md](../../README.md) · **Deep explanation:** [Role](01-role-and-architecture.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `M`, [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [20795414](12-evidence-and-timeline.md#commit-20795414) `M`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [6651bc3c](12-evidence-and-timeline.md#commit-6651bc3c) `M`, [2a17d4d6](12-evidence-and-timeline.md#commit-2a17d4d6) `M`, [a41358a4](12-evidence-and-timeline.md#commit-a41358a4) `M`, [2e8bef74](12-evidence-and-timeline.md#commit-2e8bef74) `M`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `M`, [3d5e91aa](12-evidence-and-timeline.md#commit-3d5e91aa) `R`, [649b6e6d](12-evidence-and-timeline.md#commit-649b6e6d) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `M`, [23f804e0](12-evidence-and-timeline.md#commit-23f804e0) `M`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`, [2f32925f](12-evidence-and-timeline.md#commit-2f32925f) `M`.

<a id="file-011"></a>
## `backend/.dockerignore`

Filters the backend build context used by API and migration image targets, avoiding local output/runtime material in Docker context transfer.

**Source:** [backend/.dockerignore](../../backend/.dockerignore) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`.

<a id="file-012"></a>
## `backend/API/.dockerignore`

Records ignore rules at the API subdirectory. The current Compose API context is backend/, so backend/.dockerignore is the applicable context-root file for that build.

**Source:** [backend/API/.dockerignore](../../backend/API/.dockerignore) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-024"></a>
## `backend/API/Dockerfile`

Builds the backend with the SDK, offers a dedicated EF tooling target, publishes application output, and runs the final API under the application UID with writable upload/key directories.

**Source:** [backend/API/Dockerfile](../../backend/API/Dockerfile) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [c4bfb7a7](12-evidence-and-timeline.md#commit-c4bfb7a7) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-099"></a>
## `client/.dockerignore`

Filters Node dependencies, local builds, and development artifacts from the frontend Docker context, which installs/builds its own dependencies.

**Source:** [client/.dockerignore](../../client/.dockerignore) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`.

<a id="file-106"></a>
## `client/Dockerfile`

Uses Node 22 and npm ci to compile Angular production assets, then copies output into a small Alpine publisher image.

**Source:** [client/Dockerfile](../../client/Dockerfile) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-109"></a>
## `client/asset-entrypoint.sh`

Copies compiled assets into the shared Nginx web-root volume and exits successfully; it is not a long-running frontend server.

**Source:** [client/asset-entrypoint.sh](../../client/asset-entrypoint.sh) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-182"></a>
## `docker-compose.yml`

Authoritative service graph: images/targets, preparation jobs, runtime configuration/mounts, networks, health gates, external backup/login volumes, and optional Stripe forwarding.

**Source:** [docker-compose.yml](../../docker-compose.yml) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `M`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `M`, [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [2a17d4d6](12-evidence-and-timeline.md#commit-2a17d4d6) `M`, [615840b0](12-evidence-and-timeline.md#commit-615840b0) `M`, [c4bfb7a7](12-evidence-and-timeline.md#commit-c4bfb7a7) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`, [aedecbc4](12-evidence-and-timeline.md#commit-aedecbc4) `M`, [649b6e6d](12-evidence-and-timeline.md#commit-649b6e6d) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `M`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`.

<a id="file-214"></a>
## `nginx/.dockerignore`

Limits the gateway Docker build context to intended configuration/image inputs rather than local artifacts.

**Source:** [nginx/.dockerignore](../../nginx/.dockerignore) · **Deep explanation:** [Containers](02-containers-and-startup.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-215"></a>
## `nginx/Dockerfile`

Builds the Nginx gateway image containing the configuration template, curl probe support, and custom startup entrypoint.

**Source:** [nginx/Dockerfile](../../nginx/Dockerfile) · **Deep explanation:** [Https](04-https-and-networking.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-216"></a>
## `nginx/docker-entrypoint.sh`

Checks mounted TLS files, substitutes the public HTTPS port into the template, then executes Nginx in the foreground.

**Source:** [nginx/docker-entrypoint.sh](../../nginx/docker-entrypoint.sh) · **Deep explanation:** [Https](04-https-and-networking.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `M`.

<a id="file-217"></a>
## `nginx/nginx.conf`

TLS/redirect/static SPA serving plus exact health/OAuth/webhook and general API/docs routes, gateway limit zones, request caps, and forwarded/upgrade headers.

**Source:** [nginx/nginx.conf](../../nginx/nginx.conf) · **Deep explanation:** [Https](04-https-and-networking.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [6642548b](12-evidence-and-timeline.md#commit-6642548b) `M`, [6651bc3c](12-evidence-and-timeline.md#commit-6651bc3c) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`, [aedecbc4](12-evidence-and-timeline.md#commit-aedecbc4) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`, [1b88f316](12-evidence-and-timeline.md#commit-1b88f316) `R`, [2f32925f](12-evidence-and-timeline.md#commit-2f32925f) `M`.

<a id="file-237"></a>
## `scripts/README.md`

Operator guide for startup/secrets, Stripe tools, CI fixtures, and script responsibilities, with updates as the automation evolved.

**Source:** [scripts/README.md](../../scripts/README.md) · **Deep explanation:** [Commands](03-environments-and-commands.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `A`, [23f804e0](12-evidence-and-timeline.md#commit-23f804e0) `M`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`, [2f32925f](12-evidence-and-timeline.md#commit-2f32925f) `M`.

<a id="file-238"></a>
## `scripts/backup-entrypoint.sh`

Writes cron settings including required environment values and status path, sends job output to container logs, and runs cron in the foreground.

**Source:** [scripts/backup-entrypoint.sh](../../scripts/backup-entrypoint.sh) · **Deep explanation:** [Recovery](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [2f90b96a](12-evidence-and-timeline.md#commit-2f90b96a) `A`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`.

<a id="file-239"></a>
## `scripts/backup.sh`

Runs checksum-enabled copy-only SQL backups, publishes successful-completion metadata, and prunes matching backups by configured retention age.

**Source:** [scripts/backup.sh](../../scripts/backup.sh) · **Deep explanation:** [Recovery](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [2f90b96a](12-evidence-and-timeline.md#commit-2f90b96a) `A`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`.

<a id="file-241"></a>
## `scripts/disaster-backup.sh`

Creates a fresh SQL backup and restricted archive containing that backup, .env, host secrets, and source revision. Does not export upload/key-ring/Redis volumes.

**Source:** [scripts/disaster-backup.sh](../../scripts/disaster-backup.sh) · **Deep explanation:** [Recovery](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [2e8bef74](12-evidence-and-timeline.md#commit-2e8bef74) `M`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `A`.

<a id="file-242"></a>
## `scripts/disaster-restore.sh`

Selects/extracts an archive, validates source revision and database password compatibility, restores configuration/SQL data, and resumes through make up.

**Source:** [scripts/disaster-restore.sh](../../scripts/disaster-restore.sh) · **Deep explanation:** [Recovery](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [2e8bef74](12-evidence-and-timeline.md#commit-2e8bef74) `M`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `A`.

<a id="file-243"></a>
## `scripts/infisical-core-secrets.sh`

Host fetcher with Compose JSON configuration, locking, six-file staging/validation, certificate-pair matching, unchanged-file reuse, and runtime permission normalization.

**Source:** [scripts/infisical-core-secrets.sh](../../scripts/infisical-core-secrets.sh) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `A`.

<a id="file-244"></a>
## `scripts/infisical-google.sh`

Infisical login/check and Google fetch modes; publishes a complete validated runtime file generation through a current symlink.

**Source:** [scripts/infisical-google.sh](../../scripts/infisical-google.sh) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `A`.

<a id="file-245"></a>
## `scripts/infisical-stripe.sh`

Fetches and validates the three Stripe test settings when enabled, otherwise publishes empty disabled settings; generation selection preserves prior files on retrieval failure.

**Source:** [scripts/infisical-stripe.sh](../../scripts/infisical-stripe.sh) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `A`.

<a id="file-246"></a>
## `scripts/prepare-ci-secrets.sh`

Creates disposable build-only credential/certificate fixtures, guarded by CI=true and absence of an existing secrets directory; avoids live secret fetches in CI.

**Source:** [scripts/prepare-ci-secrets.sh](../../scripts/prepare-ci-secrets.sh) · **Deep explanation:** [Ci and collaboration](06-ci-and-collaboration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `A`.

<a id="file-247"></a>
## `scripts/restore.sh`

Selects latest/explicit SQL backup, checks names/file existence, verifies checksum, restores with controlled single-user access, and returns the database to multi-user mode.

**Source:** [scripts/restore.sh](../../scripts/restore.sh) · **Deep explanation:** [Recovery](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [2f90b96a](12-evidence-and-timeline.md#commit-2f90b96a) `A`.

<a id="file-249"></a>
## `scripts/test-infisical-core-secrets.sh`

Existing synthetic-provider regression suite for core secret mapping, validation, preservation, permissions, reuse, redaction, read-only access, and CI fixture overwrite prevention.

**Source:** [scripts/test-infisical-core-secrets.sh](../../scripts/test-infisical-core-secrets.sh) · **Deep explanation:** [Ci and collaboration](06-ci-and-collaboration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `A`.

<a id="file-250"></a>
## `scripts/test-infisical-stripe.sh`

Existing synthetic-provider regression suite for Stripe enabled/disabled behavior, key validation, generation preservation, permissions, and error redaction.

**Source:** [scripts/test-infisical-stripe.sh](../../scripts/test-infisical-stripe.sh) · **Deep explanation:** [Ci and collaboration](06-ci-and-collaboration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `A`.

<a id="file-251"></a>
## `sqlServer/Dockerfile`

Defines shared SQL Server base, non-root server target, and cron-enabled backup target with Casablanca timezone and copied backup/restore scripts.

**Source:** [sqlServer/Dockerfile](../../sqlServer/Dockerfile) · **Deep explanation:** [Recovery](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `M`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `M`, [2a17d4d6](12-evidence-and-timeline.md#commit-2a17d4d6) `M`, [a41358a4](12-evidence-and-timeline.md#commit-a41358a4) `M`, [615840b0](12-evidence-and-timeline.md#commit-615840b0) `M`.

<a id="file-254"></a>
## `sqlServer/init.sh`

Reads the mounted database password into SQL Server's expected environment variable and execs sqlservr as the configured container user.

**Source:** [sqlServer/init.sh](../../sqlServer/init.sh) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `M`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `M`.

