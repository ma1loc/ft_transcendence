# Role A and Role E — backend ownership and completion workflow

This plan splits the work between **A (backend core and database)** and **E (DevOps and backend features)**. It follows the assignments in [Modules.md](Modules.md), with selected tasks transferred from A to E so E can learn REST APIs, persistence, validation, middleware, and deployment.

This document is the proposed A/E split. The original module list and [Role E workflow](ROLE_E_WORKFLOW.md) remain reference documents; their ownership descriptions have not been rewritten. Frontend implementation is delegated outside this plan. A and E still supply the API contracts and verify that the delivered interfaces work with their endpoints.

## 1. Final ownership split

### Role A — backend core and database

| Responsibility | What A delivers |
| --- | --- |
| Solution architecture | API, Core, and Infrastructure structure; dependency injection conventions; base API controller. |
| Database design | All entity models, EF configurations, DbContext, schema diagram, and seed data. E helps design the entities needed for E's features. |
| Schema migrations | Creates and reviews every migration, including file metadata and any export/import requirements. |
| Persistence patterns | Generic repository, specifications, pagination, sorting, filtering, and search specifications. |
| Products and listings | Product/listing CRUD and seller ownership rules; integration of E's file management with products. |
| Cache | Redis connection, cache service, response caching, and invalidation conventions. |
| Orders | Order aggregate and Unit of Work. |
| Public API authentication | API key authentication handler and the agreed access rules for public endpoints. |
| Notifications | SaveChanges interceptor and notification-event production; coordinates downstream integration. |
| Technical review | Reviews changes affecting shared architecture, authorization, persistence, and integration. |
| Documentation | Database diagram, architecture notes, and `docs/course-deltas.md`. |

### Role E — DevOps and backend features

| Responsibility | What E delivers |
| --- | --- |
| REST file management | Upload, metadata, content/preview, and delete endpoints; validation, storage, and access control. |
| Export/import — transferred from A | JSON, CSV, and XML export/import endpoints, validation, authorization, and transaction handling. |
| API documentation — shared with A | OpenAPI/Swagger setup and documentation; maintains the API contract with A and the existing endpoint owners. |
| Rate limiting — transferred from A | Application policies, documented limits, rejection responses, and verification through nginx. |
| Database deployment — shared with A | SQL Server container, secrets-based connection configuration, persistent volumes, and migration-job execution. |
| Infrastructure | API/client Dockerfiles, Compose, nginx, HTTPS, `.env.example`, and secret/Git-ignore configuration. |
| CI | One GitHub Actions workflow verifying backend and frontend builds. |
| TOTP 2FA backend | Setup, verification, enable/disable, login-challenge integration, and recovery-code flows using the existing identity system. |
| Operational health | Liveness/readiness endpoints and the API contract consumed by the delegated status page. |
| Backups and recovery | Scheduled SQL Server backups, file-storage backups, retention, restore verification, and disaster-recovery instructions. |
| Project coordination | README setup instructions, GitHub Issues, feature evidence, and Role E's contribution/presentation notes. |

### Shared boundaries

- **A creates migrations; E runs them through the deployment job.** E proposes metadata requirements and uses the agreed models rather than creating competing schema changes.
- **A owns product rules; E owns file rules.** Product attachment checks must respect both product ownership and file ownership.
- **A owns API key authentication; E owns rate limiting and API documentation.** User authentication and 2FA remain distinct from API keys.
- **E owns export/import behavior; A reviews database writes, product ownership, transactions, notification behavior, and cache invalidation.**
- Existing login, roles, and authorization must be available before authenticated file management and 2FA can be finished. Their foundational implementation is a dependency, not newly assigned to A.
- Reassigning implementation work does not create extra module points. Public API and export/import are still counted once each; shared modules are still counted once across the project.

## 2. Workflow rules

Follow the phases in order unless a phase explicitly allows parallel work. Check what already exists before implementing it again. Unchecked items describe work to verify or complete, not a claim that the repository lacks it.

For every feature, create an Issue with the owner, dependencies, endpoint contract, acceptance checks, and PR link. Agree on the contract, implement, verify, document, and request review. Keep frontend implementation outside A/E task ownership.

## Phase 0 — agree on scope and dependencies

**A**

- [ ] Review this split and identify existing architecture, entities, and endpoints.
- [ ] Define repository, service, DTO, validation, and error-response conventions.
- [ ] Identify the authentication and authorization integration points needed by E.

**E**

- [ ] Turn the phases into Issues with A/E ownership.
- [ ] Record which Docker, CI, health, and storage pieces already work.
- [ ] Agree with A that products are the first export/import resource; define the permitted fields and access rules.
- [ ] Record frontend requirements as external dependencies: upload/preview/delete controls, 2FA screens, and a status page.

**Finished when:** A and E have a clear task list, one export/import scope, and agreed feature prerequisites.

## Phase 1 — backend and deployment foundation

**A**

- [ ] Establish the API/Core/Infrastructure boundaries and shared dependency registration.
- [ ] Configure the DbContext and SQL Server EF provider.
- [ ] Supply an initial entity, migration, and seed data.
- [ ] Establish the repository/specification and base-controller conventions E will use.

**E**

- [ ] Verify the API and client Docker builds.
- [ ] Configure Compose services, SQL Server/Redis volumes, secrets, nginx, and HTTPS.
- [ ] Configure the migration job to use A's migrations before the API becomes ready.
- [ ] Verify the backend/frontend build workflow and document startup requirements.
- [ ] Confirm startup failures are visible when migrations fail or dependencies are unavailable.

**Finished when:** a fresh clone can build, start through HTTPS, apply migrations, and read seeded database data. Restarting preserves data.

**E learns:** dependency injection, configuration, database connections, migrations, containers, and reverse proxies.

## Phase 2 — API contract and first working endpoints

**A**

- [ ] Agree on routes, DTOs, validation, status codes, and error-response format.
- [ ] Provide the product read/list endpoints and query conventions.
- [ ] Review the initial OpenAPI document and health endpoint access rules.

**E**

- [ ] Configure OpenAPI generation and the agreed Swagger/API documentation interface.
- [ ] Create `docs/API_CONTRACT.md` with A: methods, routes, inputs, outputs, access rules, and examples.
- [ ] Complete separate liveness and readiness endpoints, including SQL Server and Redis dependency checks.
- [ ] Keep detailed operational diagnostics appropriately restricted.
- [ ] Call the endpoints through HTTPS with an API client and compare actual responses with the contract.

**Finished when:** the initial endpoints work through nginx, their contracts are documented, and readiness reflects unavailable dependencies.

**E learns:** routing, HTTP methods, DTOs, JSON responses, status codes, and endpoint documentation.

## Phase 3 — file-management REST API

**Prerequisites:** stable user authentication/authorization, A's product model, and persistent file storage.

Proposed routes below are examples; confirm the final names with A before implementation.

| Method | Example route | Purpose |
| --- | --- | --- |
| POST | `/api/files` | Upload a file using multipart form data. |
| GET | `/api/files/{id}` | Read authorized file metadata. |
| GET | `/api/files/{id}/content` | Retrieve authorized content for download or preview. |
| DELETE | `/api/files/{id}` | Delete a file with ownership/admin checks. |

**A**

- [ ] Create the agreed metadata model, EF configuration, and migration.
- [ ] Define product/file relationships and allowed product attachment operations.
- [ ] Review persistence and authorization integration.

**E**

- [ ] Implement the endpoints and storage service using the agreed architecture.
- [ ] Store metadata such as owner, original display name, generated storage key, size, content type, and upload time.
- [ ] Validate content and allowed types; align API and nginx size limits.
- [ ] Generate storage names and prevent user-controlled filesystem paths.
- [ ] Enforce access rules for metadata, content, attachment, and deletion.
- [ ] Handle storage/database failures so partial operations do not leave misleading records or unmanaged files.
- [ ] Document success/error responses and provide sample requests for the delegated UI.
- [ ] Verify valid, empty, oversized, invalid-content, duplicate-name, missing-file, and unauthorized requests.
- [ ] Verify uploaded content survives container recreation.

**Finished when:** an authorized user can upload, inspect, preview/download, and delete a file; another user cannot access protected files or attach them without permission.

**E learns:** REST resource operations, multipart requests, asynchronous I/O, service injection, EF persistence, validation, and authorization.

## Phase 4 — export/import endpoints

**A**

- [ ] Agree on a versioned product interchange schema and writable fields.
- [ ] Define seller ownership rules and how imported records are matched for updates.
- [ ] Supply any required model changes/migrations.
- [ ] Review transaction boundaries, notification events, and cache invalidation.

**E**

- [ ] Start with JSON export of authorized product data.
- [ ] Add JSON import with explicit allowed fields and record-level validation.
- [ ] Define create/update behavior, duplicate handling, maximum size/record count, and atomicity before coding database writes.
- [ ] Return actionable errors identifying invalid records; avoid silently importing part of a rejected batch.
- [ ] Add CSV and XML with the same permissions and validation rules. Configure XML parsing to prohibit external entity resolution.
- [ ] Use transactions for the agreed atomic import behavior and the existing persistence patterns.
- [ ] Preserve ownership rules; never allow input to assign arbitrary owners or privileged fields.
- [ ] Invalidate affected caches and trigger the agreed notification behavior after successful changes.
- [ ] Document formats, headers, response content types, and import/export examples.
- [ ] Verify round trips in all three formats, malformed input, duplicate records, forbidden updates, and rollback after a failed import.

**Finished when:** JSON, CSV, and XML export/import work for the agreed resource, errors are understandable, and rejected imports leave data consistent.

**E learns:** serialization, database queries, input contracts, business validation, transactions, and consistency across related services.

**Boundary:** these endpoints move selected application data. They do not replace complete SQL Server backups or restore procedures.

## Phase 5 — complete the shared public API work

**A**

- [ ] Implement API key authentication and agreed endpoint permissions.
- [ ] Provide the product/listing endpoints exposed by the public API.
- [ ] Review which endpoint contracts and fields are safe to expose.

**E**

- [ ] Implement documented rate-limit policies for the public API, uploads/imports, and 2FA verification when available.
- [ ] Choose request identity/partition rules with A; handle proxy information consistently through nginx.
- [ ] Return and document `429 Too Many Requests` on rejected requests and retry guidance where supported.
- [ ] Finish OpenAPI authentication definitions, schemas, error responses, and examples.
- [ ] Check that at least five agreed public API endpoints are implemented and documented; do not expose private endpoints merely to meet the count.
- [ ] Verify missing/invalid/valid keys, denied access, limit exhaustion, and access after the limit window resets.

**Finished when:** the agreed public endpoints support API key authentication, documented rate limiting, and usable API documentation.

**E learns:** middleware, authentication versus authorization, policy configuration, API consumers, and operational limits.

## Phase 6 — complete E's TOTP 2FA backend

**Prerequisite:** the existing Identity login flow supports integration of a second-factor challenge. This phase can proceed after Phase 3 while export/import is being reviewed.

**A**

- [ ] Review the integration with the existing authentication architecture.
- [ ] Supply/review any required migration and check secret handling in the design.

**E**

- [ ] Implement authenticated enrollment and return the authenticator URI needed for the delegated QR-code UI.
- [ ] Require a valid TOTP code before enabling 2FA.
- [ ] Integrate the login challenge: full authenticated access is granted only after the required second factor succeeds.
- [ ] Implement one-time recovery codes, recovery login, regeneration, and disable/reset flows with appropriate authentication checks.
- [ ] Apply verification limits and avoid logging authenticator secrets or codes.
- [ ] Document the challenge, setup, verification, recovery, and error contracts.
- [ ] Verify invalid/expired codes, recovery-code reuse, account isolation, and attempts to bypass the second-factor challenge.

**Finished when:** enrollment, challenged login, recovery, and disable flows work with the delivered interface, and a password alone cannot bypass enabled 2FA.

**E learns:** authentication state, challenge flows, time-based codes, sensitive data handling, and account recovery.

## Phase 7 — backups, restore, and operational recovery

**A**

- [ ] Define representative database records and relationships to verify after restore.
- [ ] Explain schema-version expectations and review the restored database for consistency.

**E**

- [ ] Schedule SQL Server backups in Compose and persist backups separately from the database container.
- [ ] Back up uploaded file storage and define how it stays consistent with file metadata in the database.
- [ ] Document frequency, retention, recovery steps, expected data-loss window, and target recovery time.
- [ ] Restore into a clean environment and verify records, product/file relationships, and actual file content.
- [ ] Demonstrate dependency failures using readiness and the delivered status page.
- [ ] Record the restore date, result, and any limitations in the disaster-recovery instructions.

**Finished when:** the team can recover the database and uploaded files using only the documented procedure, and operational failures are visible.

**E learns:** persistence, recovery, health reporting, and the distinction between exporting records and restoring an application.

## Phase 8 — integrated verification and final handoff

**A**

- [ ] Finish/review remaining core work: specifications, product ownership, cache invalidation, order aggregate/Unit of Work, and notification events.
- [ ] Review E's feature PRs and confirm they follow the shared architecture.
- [ ] Update the database diagram, architecture notes, and course-delta documentation.

**E**

- [ ] Start from a fresh clone using only README instructions.
- [ ] Verify database startup, migration execution, HTTPS, storage persistence, and the build workflow.
- [ ] Exercise the file, export/import, public API, 2FA, and health contracts through nginx.
- [ ] Verify the delegated interfaces against the documented backend behavior.
- [ ] Recheck limits, permissions, failure recovery, and database/file restore.
- [ ] Update README, API contract, Issues, and [Role E presentation](ROLE_E_PRESENTATION.md) with demonstrable results.

**Finished when:** a fresh environment works, required checks pass, and every completed feature has evidence and documentation.

## 3. Optional extra REST practice — a small product CRUD slice

Take this only after the core E workload is under control. It is an optional extension, not required for the split above.

- **A:** retain product rules, schema, repository/specifications, and overall product API ownership; assign one clearly bounded endpoint or endpoint pair to E.
- **E:** implement that slice from DTO through validation, service/database access, authorization, response, and OpenAPI documentation.
- **A + E:** agree on ownership rules and verify affected cache/notification behavior before merging.

Avoid taking the generic repository, specification framework, all migrations, or order architecture as additional E ownership at the start. Learn to use them through completed features first.

## 4. Completion checklist

### A is finished when

- [ ] Shared architecture and persistence conventions are usable and documented.
- [ ] Entities, configurations, migrations, and seed data support the delivered features.
- [ ] Product CRUD/ownership, query specifications, cache behavior, order aggregate/Unit of Work, and notification events are complete.
- [ ] Public API key authentication works and shared API contracts have been reviewed.
- [ ] Core documentation is current and relevant PRs have been reviewed.

### E is finished when

- [ ] Docker, Compose, nginx, HTTPS, secrets, persistent storage, and CI work from a fresh clone.
- [ ] File management works from upload through authorized retrieval and deletion.
- [ ] JSON/CSV/XML export/import pass the agreed validation and consistency checks.
- [ ] Rate limiting and API documentation match actual endpoint behavior.
- [ ] 2FA enrollment, login challenge, recovery, and disable flows work end to end.
- [ ] Health/status integration, scheduled backups, and database/file restoration are demonstrated.
- [ ] README, API contract, Issues, and contribution evidence are up to date.

## 5. Learning reference

For E's REST foundations, use Microsoft's [ASP.NET Core Web API guide](https://learn.microsoft.com/en-us/aspnet/core/web-api/?view=aspnetcore-10.0) and [controller return types and HTTP responses](https://learn.microsoft.com/en-us/aspnet/core/web-api/action-return-types?view=aspnetcore-10.0). Apply each concept to the endpoint you are building rather than postponing implementation until every topic is studied.
