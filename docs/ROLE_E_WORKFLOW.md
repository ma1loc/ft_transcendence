# Role E — ordered learning and completion roadmap

Updated: 2026-10-12.

This is the practical guide for finishing Role E: **Project Manager, DevOps, and feature developer**. Work through the numbered steps, learn the concepts needed for the next deliverable, implement it, and collect evidence before marking it complete.

This guide follows the current **marketplace with one layered ASP.NET Core backend**. API, Core, and Infrastructure belong to the same application. The supporting containers do not make it a microservices architecture.

Use three different statuses: **implemented** means the code/configuration exists; **verified** means its acceptance checks have passed on the delivered revision; **planned** means implementation remains. The current position comes from repository inspection. The local audit passed Compose configuration validation, shell syntax checks, and a Makefile dry run; it did not establish successful container startup, GitHub branch protection, or recovery. Do not mark those tasks verified yet.

## Start here — E's next actions

1. Read the completed-work and learning tables below. Explain the existing setup before rebuilding it or replacing parts of it.
2. Complete Step 0 with the team: confirm feature/UI owners, the proposed A/E transfer, and the Issues to track.
3. Study course sections **S1 and S2** and the local request/startup flow in Step 1. The product controller is currently empty; it is not an API feature to demonstrate yet.
4. Finish Step 2's secret permissions and clean-start verification. Keep school-machine setup based on Docker access, Make, and OpenSSL; no sudo or `mkcert -install` is required.
5. Verify CI in Step 3, then build health/status reporting in Step 4 while A/B deliver product data and authentication.
6. Use Step 5 as the integration checkpoint before protected uploads or 2FA. Finish files, 2FA, and tested backups/restoration in Steps 6–8.
7. Complete Step 9 only if its ownership transfer is adopted, then collect final evidence in Step 10.

For each step: **learn → explain the prerequisites → implement the remaining work → test → document → request review**. Existing implementation should be inspected and verified, not recreated solely to check a box.

## 1. Scope and current position

Role E's original assignment is in [Modules.md](Modules.md). Its three owned modules are:

| Module | Points in the team plan | Current code coverage |
| --- | --- | --- |
| File upload and management | 1 | Not implemented |
| TOTP two-factor authentication | 1 | Not implemented |
| Health checks, status page, backups, and disaster recovery | 1 | SQL Server/Redis checks exist; the other parts are missing |

E also owns Docker, Compose, nginx, HTTPS, secrets, build validation, README maintenance, and project tracking.

### What already exists

| Existing work | Files to read first | What still needs verification/completion |
| --- | --- | --- |
| API build/runtime and migration image targets | [API Dockerfile](../backend/API/Dockerfile) | Image builds, migration execution, runtime startup |
| Angular production asset build | [client Dockerfile](../client/Dockerfile), [asset publisher](../client/asset-entrypoint.sh) | Production build and nginx serving the latest assets |
| Six-service orchestration | [Compose](../docker-compose.yml) | Startup order, failures, persistence, dependency recovery |
| HTTPS gateway | [nginx config](../nginx/nginx.conf), [entrypoint](../nginx/docker-entrypoint.sh) | Redirect, certificate trust, API proxying |
| Environment and secret fetching | [.env.example](../.env.example), [fetcher](../scripts/infisical-core-secrets.sh), [.gitignore](../.gitignore) | Secret readability by non-root containers, existing-file permissions, history scan |
| Automatic environment preparation | [Makefile](../Makefile) | Missing `.env` is copied before startup; verify the complete flow in a fresh clone |
| Shared SQL Server connection handling | [DatabaseConnection](../backend/Infrastructure/DatabaseConnection.cs), [EF context factory](../backend/Infrastructure/AppDbContextFactory.cs) | Runtime/tooling integration with real entities |
| Controller support and product scaffold | [Program.cs](../backend/API/Program.cs), [ProductsController](../backend/API/Controllers/ProductsController.cs) | `AddControllers()`/`MapControllers()` exist; product actions still need implementation by their owner |
| Dependency health checks | [Program.cs](../backend/API/Program.cs), [RedisHealthCheck](../backend/API/RedisHealthCheck.cs) | Separate liveness/readiness and usable status reporting |
| Backend/frontend build workflow | [build.yml](../.github/workflows/build.yml) | Passing/failing GitHub runs and required branch checks |
| Setup and operational documentation | [README](../README.md), [handoff report](DEVOPS_BACKEND_REPORT.md), [service guides](services/) | Clean-clone verification and final contribution evidence |

The database context is currently empty, the initial migration creates no domain tables, `ProductsController` has no actions, and Angular has no application routes. Product features and authentication are dependencies still to be delivered by their owners. `GET /health` verifies dependencies; it does not demonstrate marketplace operations. Development OpenAPI mapping exists, but the current nginx routes do not expose `/openapi/v1.json`.

The current secret generator sets newly generated database-password files and TLS private keys to **`644`**, making them readable by every local user. Existing non-empty files are reused without changing permissions. Restrict access while preserving readability for the required container users, and verify both newly generated and reused files. The earlier SQL Server health check reported `cat: /run/secrets/db_sa_password: Permission denied`; a successful restart after that failure has not been established by this audit.

### Completed implementation from the previous checklist

These checked items describe repository contents, not completed runtime demonstrations or confirmed personal learning.

- [x] README describes a marketplace and a single layered backend.
- [x] Make prepares `.env` from `.env.example` when missing and preserves existing settings.
- [x] Development certificates use OpenSSL without sudo or system trust-store installation. Newly generated certificates cover `localhost` and `127.0.0.1`.
- [x] The EF context factory uses environment settings/secret-file configuration instead of a hardcoded password.
- [x] Template `Class1.cs` files are absent.
- [x] The migration build lives in `backend/API/Dockerfile` as `FROM build AS efupdate`; Compose selects that target. No separate `ef-update` directory exists.
- [x] Controller services and action routing are enabled; the product controller scaffold exists.
- [x] SQL Server/Redis health checks, production asset publishing, and a backend/frontend build workflow exist.
- [ ] Verify a clean startup, migration execution, persistence, and the final GitHub build check.
- [ ] Implement the original Role E feature modules and prove each acceptance check.

### What the existing work has taught — verify E can explain it

Code cannot prove that someone watched a lecture or learned a concept. The following topics have been exercised by the repository work. E should demonstrate each one using the actual files, then record it as learned in the task Issue/contribution notes.

| Existing work | Knowledge covered | Explain or demonstrate before marking learned |
| --- | --- | --- |
| API/Core/Infrastructure layout | A solution contains projects with distinct responsibilities and references. | Trace the project references and explain where an HTTP endpoint, domain rule, and database implementation belong. |
| Controller registration | Service registration, routing, controller attributes, and HTTP actions. | Explain why `AddControllers()` does not create a folder and why an empty controller exposes no product operation. |
| API and migration Docker targets | Build context, SDK versus runtime images, shared stages, build versus publish. | Locate `efupdate` and `runtime`, explain why EF tooling needs the SDK, and show which targets Compose selects. |
| Compose orchestration | Service DNS, networks, volumes, health checks, and one-shot jobs. | Trace SQL Server readiness → migration success → API startup → nginx startup; explain why the asset/migration containers exit successfully. |
| nginx and OpenSSL HTTPS | Reverse proxying, static assets, TLS certificates, ports, and local certificate trust. | Trace `/health` through nginx and use `curl --cacert`; explain the configured redirect and certificate addresses. |
| Make and configuration | Prerequisites, defaults, environment files, secret files, and idempotent setup. | Show why existing `.env`/password files are preserved and where runtime/design-time database settings come from. |
| SQL Server permission failure | Numeric container users, host file permissions, mounts, and health-check diagnosis. | Read the health-check error without exposing the password; explain `600` versus `644` and the access actually needed by SQL Server/API. |
| EF context and migration baseline | Model changes, generated migrations, applied migrations, and persistent database state. | Explain `migrations add` versus `database update`, and why an empty baseline creates no product tables. |
| Health and CI configuration | Dependency availability, exit codes, triggers, and build validation. | Explain what `/health` checks and what a passing build cannot prove about login, uploads, or restoration. |

Course completion, branch rules, Issue tracking, feature demonstrations, and personal authorship must be backed by E's own notes and contribution evidence; none is inferred from configuration files alone.

### Ownership boundaries

- **A:** shared backend architecture, product/domain entities, EF configurations, every migration, and product ownership rules.
- **B:** user registration/login, Identity, roles, and the authentication foundation E's protected endpoints require.
- **C/D:** frontend architecture and feature interfaces, according to the agreed team allocation.
- **E:** deployment, operational features, file-management rules, 2FA integration, and coordination of the complete demonstrations.

[ROLE_A_E_WORKFLOW.md](ROLE_A_E_WORKFLOW.md) proposes transferring **export/import and rate limiting** to E, sharing API documentation, and delegating frontend implementation outside A/E. Confirm that split with the team in Step 0. These transfers are conditional in this guide; they do not silently replace the original assignment or create extra module points. Until UI ownership is explicitly reassigned, E remains responsible for delivering the interfaces listed in the original Role E scope.

## 2. Recommended order

| Order | Deliverable | Main dependency |
| --- | --- | --- |
| 0 | Agree on scope, owners, Issues, and acceptance criteria | Team agreement |
| 1 | Learn the existing stack and trace a request/startup | Repository and course access |
| 2 | Finish and verify infrastructure, secrets, and migration deployment | Docker/Compose access |
| 3 | Verify CI and protect the integration branch | Workflow pushed to GitHub; repository-admin access for rules |
| 4 | Finish health endpoints and the status interface | Working API/SQL Server/Redis; UI owner |
| 5 | Integrate one real database-backed feature and authentication | A, B, and frontend owners |
| 6 | Complete file upload, retrieval, preview, and deletion | Step 5; file model/migration from A |
| 7 | Complete TOTP enrollment, challenged login, and recovery | Stable B authentication flow |
| 8 | Complete scheduled backups and tested database/file restoration | Real records and uploaded files |
| 9 | Complete agreed A/E transfers, if adopted | Product API, ownership rules, API-key work from A |
| 10 | Verify the complete application and prepare the defense | All delivered features integrated |

**Start now with Steps 0–3.** Step 4 can proceed while A/B finish the prerequisites for Step 5. Steps 6 and 7 do not depend on each other, but completing files first gives E useful practice with protected REST endpoints. Prepare the database backup job early if convenient; finish the combined recovery demonstration after file storage exists.

Project tracking, documentation, reviews, and contribution evidence run throughout every step.

## Step 0 — agree on scope and create the task board

**Current state:** responsibilities are documented; the live board, ownership decisions, and review rules have not been verified.

**Description:** turn Role E's responsibilities into small, reviewable tasks with clear owners and dependencies.

**Prerequisites:** access to the team plans and a discussion with A/B/C/D.

**Learn:** Git branches, meaningful commits, pull requests, reviews, GitHub Issues, acceptance criteria, and dependency tracking.

**Work in:** GitHub Issues, [TEAM_PLAN.md](TEAM_PLAN.md), [Modules.md](Modules.md), and [ROLE_A_E_WORKFLOW.md](ROLE_A_E_WORKFLOW.md).

**Tasks:**

- [ ] Agree whether the proposed A/E transfer is adopted; record the decision.
- [ ] Name the owners for upload/preview/delete UI, 2FA UI, and status UI.
- [ ] Ask A for architecture conventions and feature models/migrations; ask B for authentication integration points.
- [ ] Create an Issue for each deliverable in this roadmap. Include owner, prerequisites, expected behavior, acceptance checks, and eventual PR link.
- [ ] Separate code already present from work that is verified and work that is planned.
- [ ] Choose the team's review/merge process; record decisions from regular syncs.

**Finished when:** every required task has an owner, prerequisites, and a concrete completion check. UI and transferred-feature ownership are explicit.

## Step 1 — understand the application before changing it

**Current state:** architecture/configuration files exist. No completed-course record or explanation by E has been provided.

**Description:** learn enough of each layer to explain how the browser, gateway, API, database, and cache interact.

**Prerequisites:** repository access; Docker with Compose, Make, and OpenSSL for the documented local startup. Matching .NET SDK/EF CLI is needed for host-side backend tooling; host Node is only needed if developing/building Angular outside Docker.

**Learn in this order:**

1. C# basics used here: classes, interfaces, exceptions, `async`/`await`, and dependency injection, which supplies services to code that needs them.
2. HTTP: methods, routes, JSON, request/response headers, and status codes.
3. Backend layers: API handles HTTP; Core holds domain rules/interfaces; Infrastructure implements persistence and integrations.
4. EF Core: an entity, a `DbSet`, a model mapping, a migration, and the migration-history table.
5. Containers: an image versus a running container, build context, stages, networks, volumes, secrets, and health checks.
6. Angular basics: components, routes, services, HTTP requests, and forms needed for the delivered interfaces.

**Course path:** follow E's common core in [COURSE.md](COURSE.md): S1, S2, S7, S8, S10, then S19 lectures 213, 214, 220, and 223. Learn additional architecture/error-handling material when a feature needs it; learn B's Identity integration before Step 7. Docker, TOTP, upload protection, backups, and recovery need study beyond those assigned lectures.

### Study only what the next task needs

| Before starting | Study/know first | Small exercise to prove readiness |
| --- | --- | --- |
| First API integration | S1/S2: classes, DI, controllers, HTTP, entities, DbContext, migrations. | In a scratch project, write a simple GET action and explain its route/response; use Compose SQL Server for the team integration. |
| Infrastructure verification | Docker stages, Compose conditions, volumes, nginx, TLS, Unix permissions. | Explain one Dockerfile and diagnose a failed health check from logs. Use the [Compose startup guide](https://docs.docker.com/compose/how-tos/startup-order/) and [secret-file guide](https://docs.docker.com/compose/how-tos/use-secrets/). |
| CI verification | S19 lectures 213, 214, 220, 223; workflow triggers and failing command exit codes. | Read the build job and identify the backend/frontend failure points and draft-PR behavior. |
| Health/status UI | Health checks; S7/S8/S10 components, HTTP requests, routes, loading/error states. | Sketch the API response and page behavior for healthy, unavailable, and failed requests. |
| File management | Protected REST endpoints, multipart data, async I/O, validation, ownership, database/file consistency. | Sketch upload → validate → write content → save metadata, including cleanup when one operation fails. |
| TOTP | B's login flow, Identity authenticator support, challenge state, recovery codes, attempt limits. | Draw password success → pending challenge → second factor → final session, including recovery. |
| Backup/recovery | SQL backup/restore, storage paths, scheduling, retention, permissions, consistent file snapshots. | Write the restore order and identify which data/secrets are needed if the app's normal volumes are lost. |
| Final handoff | Meaningful tests, Git/PR evidence, clear technical explanation. | Explain one E feature and one teammate's component using real code and recorded results. |

Complete each exercise before editing that feature in the team repository. Record which course sections were actually watched, the exercise, and any course-to-marketplace differences. `docs/course-deltas.md` is a planned shared document owned by A, not an existing completion record.

**Tasks:**

- [ ] Read `Program.cs`, `AppDbContext`, `DatabaseConnection`, and the three backend project files.
- [ ] Trace HTTPS from nginx to `/health`, then from the API to SQL Server and Redis.
- [ ] Trace where Angular build output goes and how nginx receives it.
- [ ] Explain why `client` and `ef-update` should exit successfully while the other services keep running.
- [ ] Draw the current architecture and startup dependencies in your notes.

**Finished when:** E can explain one request, the startup chain, and the difference between building an image, creating a migration, and applying a migration.

## Step 2 — finish the infrastructure foundation

**Current state:** Dockerfiles, Compose, nginx, Make, environment copying, OpenSSL generation, and migration targets are implemented. Secret/private-key permissions and runtime verification remain open.

**Description:** make the existing stack reproducible and verify it before adding large features. Improve the existing setup rather than replacing working pieces.

**Prerequisites:** Step 1; local Docker/Compose access.

**Learn:** multi-stage builds, production configuration, container DNS, persistent mounts, nginx routing/TLS, Unix ownership and permissions, EF migration deployment, and reading service logs. [Docker's startup-order guide](https://docs.docker.com/compose/how-tos/startup-order/) explains the health and successful-completion dependency conditions used here.

**Work in:** `backend/API/Dockerfile`, `client/Dockerfile`, `client/asset-entrypoint.sh`, `docker-compose.yml`, `sqlServer/`, `nginx/`, `scripts/infisical-core-secrets.sh`, `.env.example`, `.gitignore`, build-context `.dockerignore` files, `Makefile`, and `docs/STACK_VERSIONS.md`.

**Tasks:**

- [ ] Verify the API/runtime and migration build targets and the Angular/nginx builds.
- [ ] Verify SQL Server readiness gates migrations; migration success and SQL Server/Redis readiness gate API startup; API readiness and asset publication gate nginx startup.
- [ ] Verify SQL Server/Redis stay internal and nginx supplies the browser entry point.
- [ ] Verify HTTP redirects to the configured HTTPS port and the generated certificate works for the documented local addresses.
- [ ] Verify missing/empty secret files produce useful errors without revealing secret contents.
- [ ] Check permissions for newly generated and reused secrets. With restrictive host modes, verify the actual container UID can read required mounts; fix ownership/access deliberately while keeping credentials private.
- [ ] Correct the generator's current world-readable password/private-key modes and make reused-file access deliberate. Read the README's permission troubleshooting first. Preserve the existing database password; generating a different file does not change the login stored in an existing database volume.
- [ ] Verify secrets and private keys are absent from tracked files and scan Git history with output that does not disclose credentials. If credentials are found, rotate them and coordinate remediation.
- [ ] Agree exact container versions or digests with A, then make Dockerfiles, Compose, CI, and `STACK_VERSIONS.md` consistent. The current SQL Server Dockerfile still uses a floating `2025-latest` tag.
- [ ] Keep every required non-secret setting documented in `.env.example`. Keep API internal port, proxy upstream, and health-probe port consistent.
- [ ] Verify SQL Server and Redis data survive container recreation using preserved volumes; verify the frontend volume receives rebuilt assets.
- [ ] Document startup/failure troubleshooting and submit the foundation for team review.

### Migration order — A creates; E deploys

1. A changes the entity/mapping/context.
2. A runs `dotnet ef migrations add MigrationName`, reviews the generated migration and snapshot, and commits them.
3. E builds the API/migration images containing those source changes.
4. Compose starts SQL Server and waits for its health check.
5. `ef-update` runs `dotnet ef database update` to apply pending migrations.
6. The API starts after successful migration execution and dependency readiness.

`migrations add` creates source files; `database update` applies them. The current migration container performs the second action. A new migration requires rebuilding its image. The checked-in empty baseline does not prove product tables exist. See [EF Core's migration guide](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/).

### Initial verification commands

From the repository root, using the template ports unless your local configuration differs:

```sh
make secrets
docker compose config --quiet
make up
docker compose ps -a
docker compose logs ef-update api nginx
curl --fail --cacert secrets/certs/dev.crt https://localhost:8443/health
curl --head http://localhost:8081/
```

The `client` and `ef-update` services should finish with exit code 0. Other services should run and meet their configured health checks. At this stage `/api/products` is not implemented; verify a real `/api/` route once A provides one in Step 5.

**Finished when:** a teammate can follow README setup without undocumented fixes, reach the Angular shell and health endpoint through HTTPS, inspect migration success, and verify persistence. Record the commands/results and reviewed PR.

## Step 3 — verify CI and require the build check

**Current state:** the backend/frontend build workflow is implemented. Passing/failing GitHub runs and required branch rules are unverified. The separate Discord notification workflow is not the build-validation check.

**Description:** use the existing single build-validation workflow to catch broken backend/frontend builds before integration.

**Prerequisites:** Step 2 code pushed through the team process. Repository administration is needed to configure branch rules; ask the repository owner to perform that task if E lacks access.

**Learn:** workflow triggers, jobs/steps, toolchain setup, lockfile installation, exit codes, PR status checks, and branch protection.

**Work in:** [.github/workflows/build.yml](../.github/workflows/build.yml) and GitHub repository rules.

**Tasks:**

- [ ] Verify PRs targeting `main` and pushes to `main` trigger the workflow as intended.
- [ ] Verify setup matches the agreed .NET/Node toolchain and package-manager policy.
- [ ] Verify backend restore/Release build and frontend `npm ci`/production build pass.
- [ ] In disposable PRs, deliberately break the backend and frontend separately and confirm each failure blocks the check. Do not merge the broken revisions; account for the workflow's draft-PR skip condition.
- [ ] Require a reviewed PR, the `Backend and frontend build` status check, and an up-to-date branch before merging into `main`.
- [ ] Add meaningful feature tests to this workflow as they are introduced. Build success alone does not prove authentication, storage, or restore behavior.

**Finished when:** passing and failing GitHub runs are recorded and the required check actually prevents merging broken code. Docker publishing or automated deployment is not a requirement of this existing build-validation task.

## Step 4 — complete health reporting and the status interface

**Current state:** `/health` checks SQL Server and Redis. Separate liveness/readiness routes and the status interface are not implemented.

**Before coding, explain:** a responsive process versus usable dependencies, which response the UI needs, and which nginx locations will proxy it.

**Description:** distinguish a running API from an API ready to serve requests, then make service availability understandable in the browser.

**Prerequisites:** working infrastructure. Coordinate the status interface with its agreed UI owner. Authentication is not needed to design minimal probes; detailed operational information needs an agreed access policy.

**Learn:** health checks, liveness versus readiness, response contracts, frontend loading/error states, and dependency failure behavior. Start with [ASP.NET Core health checks](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks?view=aspnetcore-10.0).

**Work in:** `backend/API/Program.cs`, `RedisHealthCheck.cs`, `docker-compose.yml`, `nginx/nginx.conf`, Angular routes/components/services, and a new `docs/API_CONTRACT.md` agreed with A/B.

**Tasks:**

- [ ] Keep SQL Server/Redis dependency checks and define separate liveness and readiness endpoints. Route names such as `/health/live` and `/health/ready` are proposals, not existing endpoints.
- [ ] Keep liveness about process responsiveness; readiness must reflect required dependencies.
- [ ] Define a minimal status response with API/SQL Server/Redis states, useful HTTP codes, and no connection strings or exception traces.
- [ ] Retain or deliberately migrate the existing `/health` contract and update Compose probes and README together.
- [ ] Add nginx routes for new endpoints; the current exact `/health` location does not automatically proxy its subpaths.
- [ ] Deliver a status page with loading, available, unavailable, and request-failure states. Keep public details minimal and protect any detailed diagnostics.
- [ ] Stop SQL Server and Redis separately in a disposable environment. Check probes, status UI, logs, and successful recovery after restart.
- [ ] Document observed startup/runtime recovery behavior. Startup dependencies alone do not demonstrate recovery after later outages.

**Finished when:** E can demonstrate the healthy state, each dependency outage, and recovery through HTTPS. This finishes health/status work, but the module remains incomplete until Step 8 proves backup and restoration.

## Step 5 — integrate a real feature and authentication with the team

**Current state:** the product controller is empty, the EF context has no domain DbSets, and the baseline creates no tables. Registration/login and marketplace UI are not implemented. A/B/C/D supply these dependencies; E verifies their integration.

**Before coding E's dependent features, explain:** how a real request reaches its controller/service/database and how B's authentication identifies the current user.

**Description:** establish one complete application path before building features that depend on users and ownership.

**Prerequisites:** infrastructure/CI ready; A/B/frontend owners deliver their assigned foundation.

**Learn:** REST routing, DTOs (request/response objects), validation, consistent error responses, dependency injection, EF queries, authentication versus authorization, and the team's cookie/token flow.

**Work in:** existing API/Core/Infrastructure layers, Angular, `docs/API_CONTRACT.md`, and `backend/API/API.http`. New controller/service names must follow A's conventions.

**Tasks:**

- [ ] A supplies a real entity, EF mapping, migration, representative seed records, and a read/list endpoint.
- [ ] B supplies registration/login and server-side role/access checks. Agree how E obtains the current authenticated user's identifier.
- [ ] Frontend owners supply a page consuming real API data and the required authentication interface.
- [ ] E rebuilds deployment images, verifies migrations create the expected schema, and exercises all routes through nginx/HTTPS.
- [ ] Agree methods, routes, request/response fields, permissions, and validation/error codes in `docs/API_CONTRACT.md`.
- [ ] Learn how to use A's persistence conventions and B's authentication without introducing competing frameworks or identity flows.
- [ ] Verify registration, login, a database-backed list, and rejection of unauthenticated/forbidden requests.

**Finished when:** a new environment can register/login and display real database data. E can explain how protected endpoints identify a user and enforce permissions. E coordinates the integration; this does not transfer all product or authentication development to E.

## Step 6 — complete file upload and management

**Current state:** not implemented; no file metadata model, storage service, upload actions, persistent upload volume, or upload UI exists.

**Before coding, explain:** allowed content/limits, owner permissions, safe storage names, and cleanup if storage or metadata persistence fails.

**Description:** let authorized users upload allowed files, retrieve/preview them under the agreed access policy, and delete them safely.

**Prerequisites:** Step 5; agreed allowed types/limits and public/private retrieval rules; A provides the file metadata model/migration and any product relationship.

**Learn:** multipart requests, `IFormFile` or streaming, async file I/O, generated storage keys, content validation, ownership authorization, persistent storage, and coordinating filesystem operations with database writes. Use [ASP.NET Core file uploads](https://learn.microsoft.com/en-us/aspnet/core/mvc/models/file-uploads?view=aspnetcore-10.0) for the platform concepts; the checklist below is this project's acceptance plan.

**Work in:** API endpoints/DTOs, Core storage interface if required by A's architecture, Infrastructure storage implementation, A's metadata/migration, `docker-compose.yml`, `nginx/nginx.conf`, and the agreed Angular interfaces. These services/components still need implementation; their exact filenames must be agreed.

**Tasks in implementation order:**

- [ ] Agree metadata: owner, original display name, generated storage key, type, byte size, upload time, and any product relationship. A creates the migration before E rebuilds the deployment images.
- [ ] Add persistent file storage writable by the API's container user. Keep protected content outside directly served static assets and never execute uploads.
- [ ] Implement authenticated upload and metadata/content/delete operations. `/api/files` routes in the A/E plan are proposals until the contract is agreed.
- [ ] Enforce actual size/content/type rules in the API. Align proxy/request-body limits with the file limit, accounting for multipart overhead. Reject empty, oversized, or invalid-content files.
- [ ] Generate storage names, retain user filenames only as display metadata, prevent path traversal, and avoid duplicate-name overwrites.
- [ ] Enforce owner/admin deletion and the agreed retrieval/product-attachment permissions on every relevant operation.
- [ ] Handle failed disk writes, failed metadata writes, missing files, and deletion failures without misleading successful records or unmanaged content.
- [ ] Apply upload request limits and document success/error responses. If cookies authenticate requests, follow B's agreed protection against forged state-changing requests.
- [ ] Deliver upload progress, preview/download, delete confirmation, and clear validation/access errors with the UI owner. Use a request mechanism that supports upload progress when that feedback is required.
- [ ] Test valid files, empty files, oversize payloads, forged MIME types, mismatched extensions/content, duplicate display names, path-like names, and another user's access/deletion attempts.
- [ ] Recreate the API container with its data volume preserved and verify both metadata and content remain usable.

**Finished when:** two users can demonstrate allowed upload/retrieval/deletion and denied cross-account operations through HTTPS, the UI shows progress/errors, and content survives container recreation. Record the test evidence before claiming the file-management module.

## Step 7 — complete TOTP two-factor authentication

**Current state:** not implemented; B's Identity/login foundation is a prerequisite.

**Before coding, explain:** why password success must not create a fully authenticated session before the second factor, and how recovery avoids bypassing the account's access rules.

**Description:** require an authenticator code in addition to a password for enrolled accounts, with a safe recovery path.

**Prerequisites:** B's stable Identity/authentication flow; agreement on partial-login state, final session/token issuance, and sensitive account changes. A creates any necessary schema migration.

**Learn:** Identity authenticator keys, time-based one-time passwords (TOTP), `otpauth://` enrollment, QR rendering, verification windows, challenge state, recovery codes, reauthentication, and verification limits. Read [Microsoft's Identity TOTP/QR guide](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity-enable-qrcodes?view=aspnetcore-10.0) and review B's actual implementation before changing login.

**Work in:** B's authentication service/endpoints, E's 2FA endpoints/contracts, the agreed Identity persistence, rate-limit configuration, and enrollment/challenge/recovery screens. These flows are not currently implemented.

**Tasks in implementation order:**

- [ ] Define authenticated setup, verification/enable, challenged login, recovery login, recovery-code regeneration, and disable/reset contracts with B.
- [ ] Create an authenticator key and return the enrollment URI only to the correct authenticated account; deliver the corresponding QR interface.
- [ ] Require a valid code before enabling 2FA. Protect key resets and other sensitive changes with the agreed recent-authentication checks.
- [ ] Change login so password success for an enrolled account yields only a restricted pending challenge. Issue the full session/token only after the required second factor succeeds.
- [ ] Generate recovery codes, display newly generated codes once, and enforce single-use redemption; define what regeneration invalidates.
- [ ] Implement disable/reset flows that preserve the agreed identity/access guarantees.
- [ ] Rate-limit verification and recovery attempts; avoid logging keys, codes, enrollment URIs, or recovery codes.
- [ ] Deliver enrollment, login challenge, recovery-code entry, disable/reset, and understandable error states with the UI owner.
- [ ] Verify valid/invalid/expired codes, challenge expiry, cross-account attempts, replay behavior, recovery-code reuse, regeneration, and password-only bypass attempts.
- [ ] Define and test TOTP replay requirements explicitly; do not assume the selected default provider rejects every repeated code within an accepted time window.

**Finished when:** enrollment, challenged login, recovery, regeneration, and disable flows work through HTTPS. Password-only access cannot bypass enabled 2FA, recovery codes cannot be redeemed twice, and the demonstrations have recorded evidence.

## Step 8 — schedule backups and prove disaster recovery

**Current state:** SQL Server/Redis volumes provide persistence. No scheduled backup job, restore script, uploaded-file backup, or verified disaster-recovery procedure exists. Persistent storage is not a backup.

**Before coding, explain:** what is backed up, where it survives, how database/file snapshots stay consistent, and which checks will prove a restore succeeded.

**Description:** recover the application after losing its database/container storage, including uploaded content and its metadata.

**Prerequisites:** real database records and file storage from Steps 5–6; A identifies representative relationships to validate. A database backup job can be prepared earlier, but final recovery must include files.

**Learn:** SQL Server backup/restore, backup destinations and permissions, scheduling, retention, database/file consistency, and recovery verification. RPO is the maximum acceptable data-loss interval; RTO is the target time to restore service. Use [SQL Server backup and restore documentation](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/back-up-and-restore-of-sql-server-databases?view=sql-server-ver17) to learn the database operations.

**Work in:** `docker-compose.yml`, new backup/scheduler/restore scripts, and a new `docs/DISASTER_RECOVERY.md`. These paths are planned deliverables, not existing backup functionality.

**Tasks in implementation order:**

- [ ] Agree backup frequency, retention, expected data-loss window, and target recovery time. Document the chosen values rather than treating an example schedule as a requirement.
- [ ] Add a SQL Server backup command and persistent destination that SQL Server can write to. Separate backups from the normal database-data volume and container filesystem.
- [ ] Add a scheduled job/container, record success/failure, and verify it runs on schedule using secret-based credentials.
- [ ] Back up uploaded files and define how the file snapshot stays consistent with database metadata, for example by pausing mutations during a coordinated backup.
- [ ] Implement retention that removes only eligible backup artifacts, preserves the required recovery sets, and reports cleanup failures.
- [ ] Document exact backup/restore commands, storage locations, permissions, required secrets/certificates, database/schema compatibility, and startup sequence.
- [ ] Define how backup copies survive the failure being tested. A separate Docker volume on the same host supports local recovery but does not cover loss of that host; record that limitation or add the agreed separate copy.
- [ ] Restore into an isolated clean environment with its own database/file volumes, using only the documented procedure.
- [ ] Verify recovered records/relationships, user login, file metadata/content, and representative application operations with A/B.
- [ ] Record backup date, restore date, measured recovery time, result, missing-data window, and limitations.
- [ ] Combine the restored application demonstration with Step 4's dependency-failure/status demonstration.

**Finished when:** a scheduled backup is observed and a clean-environment database/file restore succeeds. A backup file, persistent volume, or written procedure alone does not prove recoverability. Only now claim the complete health/status/backups/DR module.

## Step 9 — finish transferred A/E tasks, if the team adopts them

**Current state:** export/import and rate limiting are not implemented. Development OpenAPI generation exists; a complete public API documentation interface does not. The transfer is still conditional on the team's recorded decision.

**Description:** deliver the additional backend work in the proposed A/E split without delaying the original Role E modules indefinitely.

**Prerequisites:** the Step 0 ownership decision; A's product API/models, seller ownership rules, persistence conventions, and review. API-key authentication remains A's responsibility.

If the transfer is not adopted, keep these tasks with their current owners and verify their integration during Step 10. Basic file/2FA verification limits remain part of Steps 6–7 regardless of the broader public API allocation.

### 9A. Export and import JSON, CSV, and XML

**Learn:** serialization, versioned data contracts, allowed fields, record validation, transactions, duplicate resolution, ownership checks, safe XML parsing, and CSV escaping.

**Work in:** feature endpoints/DTOs/services using A's architecture, any A-created migrations, `docs/API_CONTRACT.md`, and example import/export fixtures.

- [ ] Agree the first resource, permitted fields, ownership rules, maximum size/record count, matching keys, and create/update behavior.
- [ ] Implement authorized JSON export first, then JSON import with actionable record errors.
- [ ] Define atomicity before database writes. For an agreed all-or-nothing import, reject invalid batches without partial changes and use a transaction for accepted writes.
- [ ] Add CSV/XML using the same rules. Prohibit XML external entity resolution and handle CSV quoting/escaping; decide whether spreadsheet-targeted exports need formula handling.
- [ ] Preserve seller ownership; reject privileged/arbitrary-owner fields.
- [ ] Coordinate successful-write cache invalidation and notifications with A.
- [ ] Verify round trips in all three formats, malformed input, duplicates, unauthorized updates, and rollback on failure.

**Finished when:** authorized round trips succeed, rejected imports preserve consistency, and formats/errors are documented. Exporting selected records does not replace Step 8's full recovery process.

### 9B. Public API rate limiting and documentation

**Learn:** rate-limit policies, request partitions, trusted forwarded headers behind nginx, `429` responses, reset/retry behavior, OpenAPI schemas, and API-key authentication descriptions. Read [ASP.NET Core rate limiting](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit?view=aspnetcore-10.0).

**Work in:** API middleware/policies, `nginx/nginx.conf`, OpenAPI configuration, public endpoint metadata, and `docs/API_CONTRACT.md`.

- [ ] A supplies API-key authentication, endpoint permissions, and the agreed public product/listing operations.
- [ ] E implements documented policies and partitions for public API calls, uploads/imports, and sensitive verification flows.
- [ ] Configure trusted proxy handling so client identity cannot be chosen by an arbitrary forwarded header or collapse unintentionally to nginx's address.
- [ ] Document `429` behavior and available retry guidance; verify exhaustion and access after the window resets.
- [ ] Finish OpenAPI schemas, errors, authentication descriptions, examples, and the agreed API documentation interface.
- [ ] Decide how documentation is accessed through nginx; the existing development-only OpenAPI mapping is not a complete published API interface.
- [ ] Verify at least five agreed public endpoints if claiming the public API module, with missing/invalid/valid keys and denied permissions. Count the shared module once.

**Finished when:** the agreed API consumers can authenticate, understand requests/errors, observe the stated limits, and successfully use documented public endpoints.

## Step 10 — integrated verification and final delivery

**Current state:** pending the feature work and verification above. The README now reflects the marketplace, empty controller, migration targets, and current setup limitations.

**Description:** demonstrate every completed feature on the final revision and make the project understandable to a new teammate/evaluator.

**Prerequisites:** all original Role E deliverables and adopted transfers implemented, integrated, and reviewed.

**Learn:** repeatable verification, concurrency/failure testing, operational troubleshooting, and explaining your own and another teammate's code.

**Work in:** meaningful feature/integration tests, README, `docs/API_CONTRACT.md`, `docs/DISASTER_RECOVERY.md`, Issues/PRs, and [ROLE_E_PRESENTATION.md](ROLE_E_PRESENTATION.md).

**Tasks:**

- [ ] Start from a fresh clone in a clean environment using only README instructions; verify tracked files include every required source, migration, workflow, and document.
- [ ] Verify HTTPS, redirects, database migrations, asset publication, storage persistence, and the final GitHub build check.
- [ ] Exercise file management, 2FA, status reporting, scheduled backup, and restoration independently through nginx.
- [ ] Test empty/invalid inputs, unauthorized access, SQL-injection/XSS payloads in relevant fields, upload limits, and failed storage/database operations with the feature owners.
- [ ] Test at least three simultaneous users, especially ownership isolation and single-use recovery-code behavior.
- [ ] Check desktop/mobile interfaces with C/D, browser-console errors, and unexpected failed requests.
- [ ] Stop/restart dependencies and recreate containers; verify the documented recovery behavior, including gateway/API reconnection.
- [ ] Recheck secret handling in the current tracked tree/history and ensure examples/screenshots/logs disclose no credentials.
- [ ] Link Issues to reviewed PRs/commits and ask every member to write their own README contribution section.
- [ ] Update the presentation with results, proof, a challenge, and a lesson learned for each completed task. Check whether the presentation's existing ignore rule matches the team's intended handoff.
- [ ] Prepare safe demo accounts/files and recorded evidence; explain frontend, backend, database, and one component written by another member.
- [ ] Remove incomplete module claims rather than presenting planned functionality as delivered.

**Finished when:** a fresh clone works, CI passes on the delivered revision, every claimed module has a reproducible demonstration, restore has actually succeeded, and documentation matches the code.

## 3. Evidence to save after each task

Keep the evidence in its Issue/PR and contribution notes. Do not put secret values in these records. After each phase, record both the work completed and the knowledge demonstrated; a checked implementation item does not automatically check its learning item.

| Evidence field | What to record |
| --- | --- |
| Task and owner | What E implemented versus coordinated |
| Code | Actual files changed and final commit/PR |
| Verification | Command or scenario, expected result, actual result |
| Failure behavior | Relevant invalid/unauthorized/unavailable case and its result |
| Challenge | A concrete problem encountered and how it was resolved |
| Learning | The concept E can now explain using the implementation |
| Remaining work | Any limitation or dependency; do not label partial work complete |

Use this short template for every completed task:

```text
Task / Issue:
Prerequisites supplied by:
Implemented by E / coordinated by E:
Files / commit / reviewed PR:
Study completed (section or documentation):
What I can now explain using this code:
Verification command/scenario and actual result:
Failure case and actual result:
Remaining limitations / next dependency:
```

Maintain README/API contracts when routes, storage, settings, services, or startup behavior change. Update [ROLE_E_PRESENTATION.md](ROLE_E_PRESENTATION.md) when a Role E task changes or is completed; only mark a contribution demonstrated when its evidence exists.

## 4. Final Role E completion checklist

- [ ] Scope, frontend owners, and any A/E transfers are agreed.
- [ ] API/client images, Compose, nginx, HTTPS, and migration deployment work from a fresh clone.
- [ ] Secrets are generated privately, readable only where required, absent from tracked history after any necessary remediation, and never exposed in documentation.
- [ ] Persistent database/cache/file storage behaves as documented.
- [ ] Backend/frontend CI passes, and required branch rules block broken builds.
- [ ] File upload, access-controlled retrieval, progress, preview, and authorized deletion are demonstrated.
- [ ] TOTP enrollment, challenged login, recovery, regeneration, and disable flows are demonstrated.
- [ ] Liveness/readiness and status reporting demonstrate failure and recovery.
- [ ] Scheduled backups, retention, and successful database/file restoration are demonstrated.
- [ ] Adopted export/import and public API tasks meet their agreed acceptance checks.
- [ ] README, API contract, recovery procedure, Issues, and contribution/presentation evidence match the delivered revision.
- [ ] E can explain the work without reading copied code or claiming another member's implementation as their own.
