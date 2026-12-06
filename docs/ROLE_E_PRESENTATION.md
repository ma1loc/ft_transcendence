# SouqCraft — My Role E and DevOps contribution

**Presenter:** Ilyas Meslakiam · **Role:** DevOps and feature developer  
**Repository review:** 5 December 2026 · **Branch:** `DevOps` · **Source revision:** `7f0336ae`

> My contribution was to make SouqCraft buildable, configurable, deployable, and recoverable, and to implement operational and image-management features that connect the infrastructure to the marketplace.

This is the main presentation. Read the numbered sections in order for a talk, follow the chapter links for technical explanations, and use the file references to explain a particular source file. The descriptions reflect the inspected working tree. Older planning documents are useful for ownership, but do not always describe today's implementation.

## 1. Introduce the project

SouqCraft is a marketplace where people browse products, sell their own products, place orders, and pay through Stripe. The team also built account management, Google sign-in, administration, notifications, shop follows, and real-time updates, with English, French, and Arabic interfaces.

The application has an Angular frontend and **one ASP.NET Core backend**, divided into API, Core, and Infrastructure projects. SQL Server persists application records; Redis supports caching and carts. Nginx serves the frontend and forwards requests to the backend over the Compose networks.

**What to say:** “My role was to connect these parts into a repeatable operating system for the project, and contribute backend features where deployment, security, and product behavior meet.”

Deep explanation: [Project, responsibility, and architecture](role-e-devops/01-role-and-architecture.md).

## 2. Everything covered by my contribution

“My work” below includes implementation, configuration, documentation, and integration recorded under my Git identities. It does not imply that I independently wrote every line of a shared file. The evidence chapter explains that distinction.

| Contribution | What I delivered or contributed | Explain it deeply |
| --- | --- | --- |
| Docker deployment | Backend build/publish/runtime stages, migration target, frontend asset publisher, SQL Server and gateway images | [Containers and startup](role-e-devops/02-containers-and-startup.md) |
| Compose orchestration | Dependency ordering, service networks, health gates, persistent volumes, and one-shot preparation jobs | [Containers and startup](role-e-devops/02-containers-and-startup.md) |
| Operator commands | Make targets for startup, rebuilds, environment selection, secret fetching, backups, restore, and cleanup | [Environments and commands](role-e-devops/03-environments-and-commands.md) |
| Development/production setup | Separate environment templates and startup handling for optional local Stripe forwarding | [Environments and commands](role-e-devops/03-environments-and-commands.md) |
| HTTPS and reverse proxy | TLS termination, HTTP redirect, Angular routing fallback, API/health/docs/OAuth routes, and SignalR upgrade forwarding | [HTTPS and networking](role-e-devops/04-https-and-networking.md) |
| Secret management | Infisical login/fetch jobs, validated database/admin/TLS/Data Protection secrets, Google and Stripe runtime files | [Secrets and identity integration](role-e-devops/05-secrets-and-identity.md) |
| Data Protection | Persistent key-ring volume and certificate encryption for saved ASP.NET Core keys | [Secrets and identity integration](role-e-devops/05-secrets-and-identity.md) |
| Account integration | Google verified-email claim correction, secret-based admin bootstrap, and integration with the team's Identity code | [Secrets and identity integration](role-e-devops/05-secrets-and-identity.md) |
| Continuous integration | Backend/frontend builds, merge-with-main validation, credential-free secret tests, Compose validation, and image builds | [CI and collaboration](role-e-devops/06-ci-and-collaboration.md) |
| PR notifications | Discord notification workflow for pull requests and reviews | [CI and collaboration](role-e-devops/06-ci-and-collaboration.md) |
| API traffic protection | Per-IP application limits, shared gateway allowance, forwarded-header trust, and separate webhook/SignalR policies | [Rate limiting and API documentation](role-e-devops/07-api-protection-and-docs.md) |
| API discoverability | Development OpenAPI document, Swagger UI, and gateway routes for both | [Rate limiting and API documentation](role-e-devops/07-api-protection-and-docs.md) |
| Product/backend contributions | Product endpoint work, specification/repository integration, pagination, DTOs, errors, image-aware services, and cache integration | [Backend and frontend integration](role-e-devops/11-application-integration.md) |
| Image management | Validated image storage, product images, avatar upload/replacement/deletion, metadata, ownership, cleanup, migrations, and persistent storage | [Uploads and file management](role-e-devops/08-uploads-and-file-management.md) |
| Scheduled SQL backups | Configurable cron job, timestamped backup files, retention, external backup volume, and successful-backup metadata | [Backups and recovery](role-e-devops/09-backups-and-recovery.md) |
| Database recovery | Backup verification, latest/explicit backup selection, controlled restore, and Make integration | [Backups and recovery](role-e-devops/09-backups-and-recovery.md) |
| Disaster recovery | Archive creation, configuration/secrets/source-revision capture, replacement-machine checks, and restore orchestration | [Backups and recovery](role-e-devops/09-backups-and-recovery.md) |
| Health reporting | SQL/Redis readiness, JSON service status, backup freshness, and Nginx/Compose wiring | [Health and status](role-e-devops/10-health-and-status.md) |
| Frontend delivery/integration | Angular scaffold/build configuration, build-budget adjustment, same-origin API configuration, and shared UI changes recorded in integration commits | [Backend and frontend integration](role-e-devops/11-application-integration.md) |
| Technical handoff | README, service/runbook documentation, upload/testing guides, stack notes, defense guide, and existing presentation exports/source | [Evidence and presentation assets](role-e-devops/12-evidence-and-timeline.md) |

## 3. Explain the request and startup paths

```mermaid
flowchart LR
    Browser -->|HTTPS| Nginx
    Nginx -->|Static files| Angular[Angular assets]
    Nginx -->|API / health / hub| API[ASP.NET Core API]
    API --> SQL[SQL Server]
    API --> Redis
    API --> Uploads[Uploaded image volume]
    API --> Keys[Data Protection key ring]
    Backup[Scheduled backup service] --> SQL
    Backup --> Archive[External SQL backup volume]
    Backup --> Metadata[Backup completion timestamp]
    API -->|Read-only| Metadata
```

**What to say:** “Docker service names connect internal services. Nginx publishes the web ports. Before the API starts, SQL and Redis must be healthy, migrations must finish, and the Google/Stripe secret jobs must complete. The frontend container publishes compiled assets and exits; Nginx serves those assets.”

See [startup ordering and volumes](role-e-devops/02-containers-and-startup.md) and [request routing](role-e-devops/04-https-and-networking.md).

## 4. Present the strongest implementation examples

1. **Uploads:** follow a product image from multipart request through validation, generated storage key, database metadata, and public image URL. Then explain replacement and failure cleanup. [Walkthrough](role-e-devops/08-uploads-and-file-management.md).
2. **Secrets:** follow an Infisical value into a mounted file and then ASP.NET configuration. Explain validation, failure preservation, and why the application does not receive the Infisical login volume. [Walkthrough](role-e-devops/05-secrets-and-identity.md).
3. **Recovery:** explain daily backup creation, retention, backup verification, and the separate disaster archive. State exactly which data the archive includes. [Walkthrough](role-e-devops/09-backups-and-recovery.md).
4. **Health:** compare `/health` with `/health/status`; show why an overdue backup changes the operational report without making SQL/Redis readiness fail. [Walkthrough](role-e-devops/10-health-and-status.md).
5. **CI:** trace the two build jobs and identify what a successful run proves. [Walkthrough](role-e-devops/06-ci-and-collaboration.md).

## 5. Be precise about completion and ownership

| Topic | What the reviewed repository supports |
| --- | --- |
| Backend health report | `/health` and `/health/status` are implemented. |
| Frontend status page | `/status` is planned; there is no matching application route in this revision. |
| Backups | SQL backup/restore and archive scripts exist. A timestamp records backup completion, not proof of successful restoration. |
| Disaster coverage | Archive contains a fresh SQL backup, `.env`, host `secrets/`, and source commit. It does not export uploaded image bytes, the Data Protection key ring, Redis, or the Infisical login volume. |
| Public API/import/export/payments | Shared team features. Claim the specific rate-limit, Swagger, configuration, proxy, upload, and integration work evidenced here. |
| Deployment | Production-oriented settings exist. This review does not establish a completed Azure/Cloudflare deployment. |

## 6. Every file has a reference

The inventory covers **264 distinct historical paths**: **192 currently present files** and **72 paths absent from the reviewed tree**. It includes paths in your non-merge commits and the additional admin-seeder path found in combined merge diffs. Each entry explains the file, links to its technical chapter, and gives the exact commit evidence. Removed paths have historical lookup instructions and replacement notes where identifiable.

| Reference catalog | What it covers |
| --- | --- |
| [Infrastructure and automation files](role-e-devops/13-files-infrastructure.md) | Compose, Make, environment examples, Dockerfiles, Nginx, workflows, shell scripts, and ignore rules |
| [Backend files](role-e-devops/14-files-backend.md) | API startup/controllers/DTOs/services, Core contracts/models, Infrastructure persistence, and migrations |
| [Frontend files](role-e-devops/15-files-frontend.md) | Angular build configuration, application shell, shared UI integration, translations, and environments |
| [Documentation and presentation files](role-e-devops/16-files-documentation.md) | Existing guides, runbooks, deck source, exported decks, and preview images |
| [Removed and replaced files](role-e-devops/17-files-history.md) | Earlier layouts, scripts, migration baselines, temporary scaffolds, and renamed UI paths |

The counts describe historical contribution evidence, not 264 independently authored features. Generated files and broad integration commits are identified in the catalogs.

## 7. Evidence and checks

This review identified **41 non-merge commits** and **22 merge commits** reachable from the reviewed `HEAD` under `ilyas` / `Ilyas Meslakiam` identities. The full chronological lists, attribution method, inspection commands, checks performed, and demo questions are in [Evidence and timeline](role-e-devops/12-evidence-and-timeline.md).

During this documentation task, both existing credential-free secret test scripts passed, syntax checks passed for 15 shell scripts, and `docker compose config --quiet` passed. Documentation links and inventory coverage are checked separately. No service was started, database restored, payment sent, or live secret fetched for this report.

**Closing statement:** “I contributed the deployment and operating foundations of SouqCraft, image-management features, and the technical documentation needed to explain and maintain them. I can trace each claim to the source and distinguish implementation from runtime verification.”
