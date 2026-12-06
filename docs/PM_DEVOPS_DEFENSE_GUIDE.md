# SouqCraft — Project Manager and DevOps Defense Guide

**Contributor:** Ilyas (`meslakiam`)  
**Roles:** Project Manager, DevOps contributor, backend feature contributor  
**Review date:** 4 December 2026  
**Evidence:** supplied subject v21.2, local `DevOps` branch, Git history, repository documentation, and inspected GitHub PRs.

This guide separates implemented contributions, assigned responsibilities, and topics to understand. It is preparation material, not a runtime certification or a guarantee that evaluators will accept a module. PR states below reflect the review date.

## 1. My contribution in one minute

> I am the project manager and a DevOps contributor for SouqCraft, a marketplace built with Angular and ASP.NET Core. I worked on Docker deployment, Nginx and HTTPS, environment configuration, Infisical secrets, continuous integration, persistent storage, database backups and recovery, and backend health reporting. I also implemented shared image storage for product photos and user avatars. My coordination work includes PR visibility, integration, documentation, and writing handoffs between backend and frontend work.

Add real examples of meetings, deadlines, task distribution, and blockers you handled. Do not present responsibilities assigned in a planning document as proof that you performed every task yourself.

## 2. Understand the whole project

SouqCraft is a marketplace with product browsing and selling, profiles, orders, Stripe payments, administration, real-time updates, notifications, and language support.

| Layer | Technology | What to explain |
| --- | --- | --- |
| Frontend | Angular, Tailwind CSS, Transloco | Components, routing, forms, state, responsive styling, translations |
| Backend | ASP.NET Core | Request handling, dependency injection, middleware, authentication, authorization |
| Application structure | API, Core, Infrastructure | Responsibilities and dependency boundaries |
| Database | SQL Server, Entity Framework Core | Entities, relationships, migrations, transactions |
| Cache | Redis | Why caching helps, expiry, invalidation, persistence |
| Real-time | SignalR | Server events, connections, reconnection, access control |
| Payments | Stripe | Payment intents, signed webhooks, retries, idempotency |
| Entry point | Nginx | HTTPS, static assets, reverse proxy, request limits |
| Deployment | Docker Compose | Services, networks, volumes, startup dependencies |
| Secrets | Infisical and mounted files | Storage, provisioning, access, rotation |
| CI | GitHub Actions | Build validation and its limits |

### Architecture

```text
Browser
  |
  | HTTPS
  v
Nginx
  |-- serves built Angular assets
  |-- forwards /api/* and SignalR requests --> ASP.NET Core API
  |-- forwards health requests ------------> ASP.NET Core API
                                               |-- SQL Server
                                               |-- Redis
                                               |-- Upload storage
                                               |-- Stripe / Google integration

Preparation and supporting jobs:
  Infisical fetchers -> runtime secret files
  EF migration job -> database schema
  Backup scheduler -> SQL backup files and completion timestamp
```

**The backend is a layered monolith.** Separate supporting containers do not turn the backend into microservices. API, Core, and Infrastructure form one backend application.

## 3. My roles and responsibilities

### Project Manager

| Responsibility | Evidence or example to prepare |
| --- | --- |
| Divide and coordinate tasks | Explain the team's backend, frontend, and DevOps split |
| Track progress and blockers | Show actual issues, PRs, and a blocker you resolved |
| Coordinate integration | Explain branch synchronization, reviews, and merge conflicts |
| Make work visible | Discord notifications for PR and review activity |
| Write clear handoffs | Frontend status-page issue specifying endpoint, states, and error handling |
| Track subject requirements | Distinguish mandatory requirements, module points, and incomplete work |
| Maintain documentation | Setup, service explanations, backup/recovery procedures |

Role distinctions:

- **Product Owner:** product vision, feature priorities, acceptance.
- **Project Manager:** coordination, progress, risks, blockers.
- **Tech Lead:** architecture, technical decisions, code quality.
- **Developer:** implementation, validation, review, documentation.

Prepare one real example for each: planning a task, removing a blocker, resolving an integration problem, and improving team communication. Repository history does not prove meeting frequency or deadline management.

### DevOps contributor

I provide the environment and operating procedures that let the team build, start, configure, inspect, and recover the application. This includes container builds, networking, HTTPS, secrets, persistence, CI, backups, and health reporting.

### Backend feature contributor

My work also includes shared image storage, product-photo and avatar handling, related metadata and relationships, validation, and infrastructure middleware integration.

## 4. Contribution inventory and evidence

| Area | Contribution | Key source |
| --- | --- | --- |
| Containers | Backend build/runtime/migration targets, frontend asset build, SQL Server and backup targets | `backend/API/Dockerfile`, `client/Dockerfile`, `sqlServer/Dockerfile` |
| Orchestration | Services, networks, volumes, health dependencies, one-shot jobs | `docker-compose.yml` |
| Startup | Single-command entry point and development/production configuration | `Makefile`, `scripts/start-souqcraft.sh` |
| HTTPS | TLS entry point, redirects, proxy headers, SPA fallback | `nginx/nginx.conf` |
| Secrets | Infrastructure, OAuth, and Stripe secret provisioning | `scripts/infisical-*.sh` |
| CI | Backend/frontend builds, Compose validation, image builds, secret-script checks | `.github/workflows/build.yml` |
| Coordination | PR and review notifications | `.github/workflows/discord-pr.yml` |
| Data Protection | Persistent XML key ring protected with a certificate | `backend/API/Program.cs`, `docker-compose.yml` |
| Backups | Native SQL backups, cron scheduling, retention, restoration | `scripts/backup.sh`, `scripts/backup-entrypoint.sh`, `scripts/restore.sh` |
| Disaster recovery | Portable database/configuration/secret archive and recovery script | `scripts/disaster-backup.sh`, `scripts/disaster-restore.sh` |
| Uploads | Shared image service, product images, avatars, ownership and validation | `backend/Infrastructure/Services/ImageService.cs`, `backend/API/Services/ProductService.cs`, `backend/API/Services/AvatarService.cs` |
| API infrastructure | Rate limiting and OpenAPI/Swagger integration | `backend/API/Extensions/RateLimitingExtensions.cs`, `backend/API/Program.cs` |
| Health | Database/Redis readiness and backup-freshness reporting | `backend/API/HealthChecks/`, `backend/API/Extensions/HealthStatusExtensions.cs` |

### PR evidence

| PR | Highlight | State when reviewed |
| --- | --- | --- |
| [#21](https://github.com/meslakiam/ft_transcendence/pull/21) | Rate limiting | Merged |
| [#53](https://github.com/meslakiam/ft_transcendence/pull/53) | DevOps integration work; inspect its diff for precise scope | Merged |
| [#63](https://github.com/meslakiam/ft_transcendence/pull/63) | Persistent Data Protection keys and certificate protection | Merged |
| [#95](https://github.com/meslakiam/ft_transcendence/pull/95) | Product-image and avatar uploads | Merged |
| [#125](https://github.com/meslakiam/ft_transcendence/pull/125) | DevOps proposal | Closed without merge |
| [#180](https://github.com/meslakiam/ft_transcendence/pull/180) | Further DevOps integration | Open |

Commit `e669b3fa` is direct evidence of my image-upload work. Commit `2f32925f` and its documentation describe backend status reporting; its title does not prove that a frontend status page exists.

## 5. Subject modules and mandatory requirements

**Major module means 2 points; minor module means 1 point.** A large amount of work does not automatically constitute a major module. The subject requires at least 14 validated module points across the team.

| Work | Subject category | What I can claim or explain |
| --- | --- | --- |
| Containerized single-command startup | Mandatory requirement | My infrastructure contribution; no separate module points just for Docker |
| HTTPS and safe configuration | Mandatory technical requirements | My deployment and secret-management contribution |
| Angular + ASP.NET Core | Major: frontend and backend frameworks, 2 points team-wide | Understand both; infrastructure support is not sole authorship of both frameworks |
| File upload and management | Minor, 1 point | My implemented image-upload contribution; verify every subject requirement before claiming validation |
| Two-factor authentication | Minor, 1 point | Assigned to Role E, but visible UI/authentication work is shared with teammates |
| Health checks, status page, backups, disaster recovery | Minor, 1 point | Backend health and recovery work exists; frontend `/status` remains pending in the inspected code |
| Secured public API | Major, 2 points | Rate limiting and documentation are supporting contributions; API keys and endpoints are team work |

Do not claim the ELK, Prometheus/Grafana, or backend-microservices major modules based on the inspected infrastructure. Those are separate subject modules.

For uploads, the subject includes multiple file types, validation, access control, preview where applicable, upload progress, and deletion. Supporting JPEG/PNG/GIF/WebP alone does not establish that every criterion is satisfied; review the UI and the evaluator's interpretation of the file-type requirement.

For 2FA, visible frontend commits are by `ma1loc`, with related authentication work by other teammates. State exactly what I implemented, integrated, tested, or coordinated.

## 6. Docker and deployment: what I must know

### Main concepts

- **Image:** packaged filesystem and configuration used to create containers.
- **Container:** isolated process environment running from an image, sharing the host kernel.
- **Volume:** persistent storage with a lifecycle separate from an individual container.
- **Bind mount:** a host path mounted into a container.
- **Network:** communication between connected services; Compose provides service-name discovery.
- **Multi-stage build:** separates compilation/tooling from the final runtime image.
- **One-shot service:** performs preparation and exits, such as EF migration or frontend asset publication.

### My startup flow

1. `make up` prepares `.env` if missing.
2. It prepares external volumes and checks Infisical login.
3. Infrastructure secrets are fetched and validated.
4. The startup script selects normal startup or optional development Stripe listening.
5. Compose builds images and starts services according to dependencies.
6. SQL Server becomes healthy; EF migrations complete.
7. Secret-fetch jobs complete and required dependencies become healthy.
8. The API starts; the frontend job publishes assets; Nginx starts after its dependencies succeed.

### Questions

1. How does a container differ from a VM?
2. Why use Compose rather than independent `docker run` commands?
3. Explain each backend Dockerfile stage.
4. Why run the runtime API as a non-root user?
5. Why does the frontend container exit after publishing assets?
6. What is the difference between `ports` and `expose`? (`expose` does not enforce isolation.)
7. How does the API resolve `mssql` and `redis`?
8. What do `service_healthy` and `service_completed_successfully` mean?
9. Does an unhealthy status automatically restart a container? (No, not with the configured policy alone.)
10. What survives `make down`, `make fclean`, and `docker compose down -v`?
11. Why is the backup volume external? Can a Docker administrator still delete it?
12. What happens if migrations fail?

Read: [Compose](../docker-compose.yml), [Makefile](../Makefile), [API Dockerfile](../backend/API/Dockerfile), [frontend Dockerfile](../client/Dockerfile).

## 7. Nginx, HTTPS, and networking: what I must know

Nginx serves the Angular application and proxies backend traffic. Browser traffic uses HTTPS; the internal proxy-to-API connection uses HTTP, permitted by the supplied subject for internal backend communication.

- TLS protects traffic in transit; it does not replace authentication, validation, or authorization.
- A self-signed certificate encrypts traffic but requires explicit trust to avoid an issuer warning.
- `X-Forwarded-Proto` preserves the browser's original scheme.
- Forwarded client addresses support meaningful IP-based limiting.
- Trusted-proxy configuration prevents arbitrary clients from supplying trusted forwarding information.
- Angular needs an `index.html` fallback for routes that are not physical files.
- SignalR requires appropriate proxy handling for upgraded connections.

### Questions

1. Trace a product request from browser to database and back.
2. Where does TLS terminate?
3. What is the difference between a certificate, public key, and private key?
4. Why does a self-signed certificate trigger a warning?
5. Why redirect HTTP to HTTPS?
6. Why does the proxy overwrite forwarded headers?
7. What breaks if the API thinks the original request used HTTP?
8. Why does refreshing an Angular route need the SPA fallback?
9. How do proxy request-size limits interact with API upload limits?
10. Why is a CORS policy different from authentication or authorization?

Read: [Nginx configuration](../nginx/nginx.conf), [Nginx guide](services/NGINX_SERVICE.md).

## 8. Secrets and Data Protection: what I must know

Infisical stores secrets. Provisioning scripts fetch values into runtime files or volumes. Application containers receive the values they need; they do not receive the saved Infisical login volume.

Infrastructure secret provisioning stages values, checks missing entries and certificate/key pairs, and preserves existing runtime files when validation fails. `flock` serializes concurrent infrastructure fetches.

Important distinctions:

| Mechanism | Purpose |
| --- | --- |
| `.env` | Local configuration and interpolation; ignored by Git |
| Versioned environment templates | Document required settings without real credentials |
| Infisical | Central secret storage and controlled fetching |
| Mounted secret files | Deliver credentials to processes at runtime |
| TLS certificate/key | Protect network communication |
| Data Protection XML key ring | Protect framework data such as authentication cookies |
| Data Protection certificate/key | Protect persisted Data Protection keys at rest |
| Password hashing | Verify passwords without storing their plaintext |

File-backed Compose secrets are mounts, not an encrypted vault. Docker administrators retain access. Updating a stored secret does not automatically rotate the corresponding SQL login or admin account.

### Questions

1. Why is `.gitignore` insufficient after a credential was committed? (Revoke/rotate it.)
2. Why avoid secrets in Dockerfiles, build arguments, logs, and source control?
3. What happens if Infisical is unavailable during startup?
4. Why validate a complete secret set before publishing files?
5. Why do container user IDs matter for mounted-file permissions?
6. What is least privilege in this deployment?
7. Why persist the Data Protection key ring across restarts?
8. Why is preserving only the protecting certificate insufficient?
9. How would I rotate a database password safely?
10. How would I rotate a Data Protection certificate without losing access to old keys?

Read: [Infisical infrastructure guide](INFISICAL_INFRASTRUCTURE_SECRETS.md), [Data Protection guide](data-protection-setup.md).

## 9. CI and integration: what I must know

The workflow builds the backend and Angular production application. A separate job checks secret-provisioning scripts, prepares disposable configuration, validates Compose, and builds deployment images. PR validation integrates the latest `main` into the PR changes in the runner checkout.

**These are build/configuration checks.** The workflow does not start the full stack, run migrations against a live database, or prove an end-to-end checkout works. A successful workflow is useful evidence with a defined scope.

### Questions

1. What is CI? How does it differ from continuous delivery and deployment?
2. What triggers this workflow?
3. Why merge the latest target branch during validation?
4. Why use `npm ci` rather than an unconstrained install?
5. Why build through Compose?
6. Why use disposable secret fixtures rather than production credentials?
7. Which failures can this workflow detect? Which can it miss?
8. What runtime checks would strengthen it?
9. How do Discord PR notifications help coordination?
10. Does a passing build mean a feature meets its acceptance criteria?

Read: [build workflow](../.github/workflows/build.yml), [Discord workflow](../.github/workflows/discord-pr.yml).

## 10. Rate limiting and API documentation: what I must know

The application configures a fixed-window API allowance of **100 requests per 60 seconds per client IP**. Nginx separately applies a shared API limit keyed by server name. Clients behind the same public IP share the application allowance.

SignalR has a separate concurrency policy. Stripe webhooks bypass the ordinary application API allowance and have a dedicated bounded allowance in Nginx.

OpenAPI describes the API contract. Swagger UI renders an interactive interface. In the inspected application, OpenAPI/Swagger mapping is enabled in Development.

### Questions

1. What is a fixed-window limiter? What burst behavior can happen at a window boundary?
2. Why limit at both Nginx and application levels?
3. What does HTTP `429` mean? What does `Retry-After` communicate?
4. Why can users on the same school network affect each other's allowance?
5. Why must client IP forwarding be trustworthy?
6. How would in-memory limiting behave with multiple API replicas?
7. Why isolate webhook traffic from ordinary API traffic?
8. What is the difference between OpenAPI and Swagger UI?
9. Why does API documentation not replace authentication and authorization?

Read: [rate-limiting implementation](../backend/API/Extensions/RateLimitingExtensions.cs), [rate-limiting guide](services/RATE_LIMITING.md), [OpenAPI guide](services/OPENAPI_SWAGGER.md).

## 11. Backups and disaster recovery: what I must know

The backup service runs cron inside its container. Documented defaults are daily at **04:00 Africa/Casablanca**, retaining backups for **7 days**; actual behavior depends on deployed configuration.

SQL Server writes timestamped native `.bak` files into the shared external backup volume. The script uses `COPY_ONLY` and `CHECKSUM`, records successful completion, then removes expired matching backups. Failed backups do not publish a new successful timestamp.

Restoration verifies the backup, moves the database to single-user mode when needed, restores with replacement, and returns it to multi-user mode. The Make target stops API and scheduler activity around the restore.

| Term | Meaning in this project |
| --- | --- |
| Persistence | Keep live data when containers are replaced |
| Backup | Keep an earlier recoverable database copy |
| Retention | How long backup files are kept |
| RPO | Acceptable data loss measured in time |
| RTO | Acceptable time to restore service |
| `COPY_ONLY` | Avoid changing the base used by differential backups |
| `CHECKSUM` | Support detecting corruption in backup/restore operations |
| `RESTORE VERIFYONLY` | Check backup properties/readability without restoring; not a substitute for a real restore drill |

### Recovery limits to state honestly

- Daily successful backups can still lose roughly a day of database changes. Missed jobs can increase that gap.
- Cron does not automatically catch up jobs missed during downtime.
- An external Docker volume still lives on the same host; it is not an off-site backup.
- Copying disaster archives to another host or drive is manual.
- The disaster archive includes a database backup, `.env`, local secrets, and source revision.
- It does **not** include uploaded image bytes, Redis data, or the persistent Data Protection XML key ring.
- Restoring the database alone can therefore leave image metadata pointing to missing files.
- The archive contains sensitive configuration and private keys. File permissions restrict access, but the archive is not encrypted by these scripts.
- RTO must be measured through a recovery exercise; do not invent a guaranteed duration.

### Questions

1. Why is a volume not a backup?
2. Why share a backup directory between SQL Server and the scheduler?
3. What does each cron field mean?
4. Why explicitly pass settings to cron?
5. Why run cleanup only after backup success?
6. Why verify before replacing the database?
7. What happens to writes after the restored backup's timestamp?
8. What happens if the host disk fails?
9. Which state is missing from the disaster archive?
10. How would I verify application correctness after a restore?
11. What are the current RPO assumptions, and how would I measure RTO?

Read: [backup and recovery guide](DEVOPS_DATABASE_BACKUPS.md), [backup script](../scripts/backup.sh), [restore script](../scripts/restore.sh), [disaster archive script](../scripts/disaster-backup.sh).

## 12. Health checks and status: what I must know

| Endpoint | Checks | Behavior |
| --- | --- | --- |
| `/health` | SQL Server and Redis readiness | Plain text; healthy `200`, unhealthy `503` |
| `/health/status` | Readiness plus backup freshness | JSON; healthy `200`, degraded/unhealthy `503` |
| `/status` | Intended human-facing frontend | Pending in the inspected code |

The backup check reads a successful-completion timestamp from a shared metadata volume. The default maximum age is 26 hours. Missing, stale, malformed, future, or unreadable timestamps produce a degraded result.

Backup freshness does not affect `/health`: serving requests and having recent backups are separate concerns. A timestamp confirms recorded completion, not that restoration will succeed.

### Questions

1. What is readiness? What is liveness?
2. Why is checking only that a process exists insufficient?
3. Why can the API be reachable while SQL Server is unhealthy?
4. Why can the service be usable while backup status is degraded?
5. Why must the frontend process JSON returned with `503`?
6. Why omit exception details and connection strings from public health reports?
7. Why should a failed refresh show unknown/unavailable rather than stale green status?
8. Why do health checks not replace metrics, logs, and alerting?

Read: [health/status guide](health-checks-and-status.md), [status mapping](../backend/API/Extensions/HealthStatusExtensions.cs), [backup check](../backend/API/HealthChecks/BackupFreshnessHealthCheck.cs).

## 13. Image uploads: what I must know

### Request flow

1. An authenticated client sends `multipart/form-data`.
2. A controller binds the input and passes it to the product/avatar service.
3. The feature service checks ownership or the current user.
4. `ImageService` checks size, filename, signature bytes, and MIME consistency.
5. It generates a GUID storage name and streams the file while enforcing actual byte limits.
6. The feature service saves image metadata and relationships in SQL Server.
7. File bytes remain in the upload volume and are served through `/api/images/...`.

Current defaults are **5 MiB per image** and **30 MiB per request**, subject to proxy and application configuration. Supported formats are JPEG, PNG, GIF, and WebP. Products support 1–5 photos; an avatar is optional and singular.

Public image reads are allowed. Authentication and ownership restrict changes. SQL stores metadata, not the image bytes.

### Questions

1. Why is the supplied filename or MIME type untrustworthy?
2. What are magic bytes? Why is a header signature not full image validation?
3. Why generate GUID filenames?
4. How do path-traversal protections work here?
5. Why count streamed bytes even after checking the declared length?
6. Why stream rather than load the whole upload into memory?
7. How do product-owner and avatar-owner checks work?
8. What happens if disk writing succeeds but the database save fails?
9. Why delete old files after database changes succeed?
10. Why can crashes still leave orphan files?
11. How do database cascade deletion and physical-file cleanup differ?
12. How would I back up uploaded files consistently with their database metadata?

SQL and disk do not share one atomic transaction. Cleanup is compensating behavior and can fail; do not claim absolute consistency across crashes.

Read: [upload overview](image-uploads.md), [product uploads](product-image-uploads.md), [avatar uploads](avatar-image-uploads.md), [image service](../backend/Infrastructure/Services/ImageService.cs).

## 14. Security, database, and teammate features to understand

Every member should explain the complete project at a useful level, including features they did not author.

| Topic | Questions to answer |
| --- | --- |
| Authentication | How does login establish identity? How are passwords hashed and verified? |
| Authorization | How are admin access and resource ownership enforced? |
| Cookies | What do Secure, HttpOnly, and SameSite mean? Which settings does this project use? |
| CSRF and XSS | What is each threat? Which defenses apply to the current authentication and frontend design? |
| TOTP 2FA | How do shared secrets and time produce codes? What happens if the authenticator is lost? |
| OAuth | What happens during Google sign-in? What protects callback integrity? |
| EF Core | What are DbContext, migrations, tracking, relationships, and transactions? |
| Database schema | Explain users, products, images, orders, seller orders, order items, and foreign keys |
| Concurrency | What happens when two users update the same resource or buy the last item? |
| Redis | What is cached? When is it invalidated? What happens after a cache miss? |
| SignalR | How are events delivered and authorized? How does reconnection work? |
| Stripe | Why verify webhook signatures against the original body? |
| Payment retries | How do idempotency keys and event deduplication prevent repeated effects? |
| Order lifecycle | Can a webhook arrive before the browser redirect? How does reconciliation help? |
| i18n and RTL | How do EN/FR/AR translations and Arabic layout direction work? |
| Validation | Why must the backend validate even when Angular already validates? |

Read the actual implementation before answering security questions. A framework capability does not prove the project enabled or configured it correctly.

## 15. Practical demonstrations and small modifications

Practice recovery or failure experiments in a disposable environment. Restoring a backup replaces data; cleanup targets can delete volumes.

### Read-only inspection commands

```bash
git status --short
git branch --show-current
docker compose ps -a
docker compose logs --tail=100 api nginx mssql backup
docker compose config --quiet
curl --cacert secrets/certs/dev.crt https://localhost:8443/health
curl --cacert secrets/certs/dev.crt https://localhost:8443/health/status
```

Use the deployed HTTPS port if it differs from `8443`. Avoid displaying unrestricted resolved configuration in a presentation because it can contain sensitive values.

### Demonstrations to prepare

- Explain `make up` from Makefile to running services.
- Show the migration job completing before the API starts.
- Show persistent data after container replacement.
- Explain a passing and failing CI run.
- Upload a valid image and reject an oversized or unsupported file.
- Demonstrate that another user cannot edit someone else's product images.
- Create a database backup and restore known test data in an isolated stack.
- Show healthy, degraded-backup, and unavailable dependency states.
- Explain recovery on a replacement host and identify state the archive omits.

### Likely small modification requests

- Change an upload-size limit consistently across relevant layers.
- Change the backup schedule, retention, or freshness threshold.
- Change the API request allowance and explain its scope.
- Add a safe field to the public status response.
- Adjust a health check or its HTTP status mapping.
- Explain what configuration requires a rebuild, recreation, or process reload.

## 16. Known gaps before evaluation

- [ ] Complete and demonstrate the frontend `/status` page.
- [ ] Recheck PR #180 and distinguish merged work from branch-only work.
- [ ] Update the README to match implemented behavior and the subject's required sections.
- [ ] Clarify individual ownership of 2FA and other shared work.
- [ ] Verify all upload-module criteria, including UI behavior and file-type expectations.
- [ ] Extend or explicitly document disaster recovery coverage for uploads and Data Protection keys.
- [ ] Confirm off-host archive copies and perform a measured restore drill.
- [ ] Confirm credentials previously committed in history were revoked/rotated; ignoring files is insufficient.
- [ ] Demonstrate claimed modules rather than relying on checklist marks or commit titles.
- [ ] Prepare real examples of PM decisions, blockers, coordination, and lessons learned.

## 17. Suggested preparation order

1. Explain the product, team roles, and my contribution without reading notes.
2. Trace startup, one browser request, and one image upload through the source.
3. Explain Docker networking, volumes, HTTPS, and secret provisioning.
4. Practice backup/restore and understand current recovery gaps.
5. Explain health reporting, rate limiting, and CI boundaries.
6. Review authentication, 2FA, database relationships, SignalR, and payments with their authors.
7. Rehearse practical demonstrations and a small configuration change.

For every topic, be able to answer: **What does it do? Why did we choose it? Where is it implemented? How was it checked? What can fail?**
