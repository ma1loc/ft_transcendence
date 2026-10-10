# Role E completion workflow

Follow these tasks in ascending order. Do not claim a module until every completion check for that module passes.

## Current position

The Docker and HTTPS foundation exists. The backend builds successfully, Compose defines the current services, and nginx is configured as the public gateway. The three Role E modules are not complete yet: file management and 2FA have not started, while health checks are only one part of the health/backups/disaster-recovery module.

## 1. Finish and merge the infrastructure foundation

- [ ] Decide whether to keep the uncommitted SQL Server health-check timing change in `docker-compose.yml`, then commit it separately if it is needed.
- [ ] Run the complete stack with `docker compose up --build`.
- [ ] Verify that SQL Server, Redis, the migration job, API, Angular asset build and nginx all start in the correct order.
- [ ] Verify the HTTPS application, the HTTP-to-HTTPS redirect, `/api` proxying and `/health` through nginx.
- [ ] Restart the stack and confirm the SQL Server and Redis volumes preserve data.
- [ ] Open a pull request from `DevOps` to `main`, get one review and merge it before adding large Role E features.

Complete when a teammate can clone the repository, follow the README and start the foundation without undocumented manual fixes.

## 2. Make secrets and versions reliable

- [ ] Change generated secret-file permissions from `644` to `600` where host access allows it.
- [ ] Confirm `.env`, `secrets/`, database passwords, certificate private keys and connection strings are ignored by Git.
- [ ] Check the Git history for accidentally committed credentials before the final defense.
- [ ] Make SQL Server password generation always satisfy SQL Server password-complexity rules.
- [ ] Replace floating container tags with the exact versions agreed by the team.
- [ ] Document every required non-secret variable in `.env.example`.

Complete when a new clone can generate valid local secrets and no credential is stored in the repository.

## 3. Add one build-validation GitHub Action

The workflow is implemented in `.github/workflows/build.yml`. It runs for pull requests targeting `main` and for pushes to `main`, including merged pull requests.

The single workflow must:

1. Check out the repository.
2. Install the project's declared .NET and Node versions.
3. Restore and build `backend/Ecommerce.slnx` in Release mode.
4. Run `npm ci` in `client/`.
5. Build the Angular production application.
6. Fail immediately if either build returns an error.

Tests can be added to this same workflow when the team creates them. A separate deployment, Docker-publishing or multi-workflow CI system is not required for Role E's current plan.

After the workflow has run on GitHub at least once, protect `main` in the repository settings:

1. Open **Settings → Rules → Rulesets** and create a branch ruleset targeting `main`.
2. Enable **Require a pull request before merging**.
3. Enable **Require status checks to pass before merging**.
4. Add `Backend and frontend build` as the required status check.
5. Enable **Require branches to be up to date before merging**.
6. Do not allow direct pushes or bypasses except for a documented emergency process.

The workflow file is implemented. This step is fully complete when branch protection is enabled, a deliberately broken backend or frontend build produces a failed check, and valid code produces a passing check.

## 4. Complete the walking skeleton with the team

Coordinate rather than implementing everybody else's features:

- [ ] A provides the first real entity, SQL Server mapping and migration.
- [ ] B provides registration and login endpoints.
- [ ] C provides one page that displays real database data.
- [ ] E ensures all of them work together through Docker Compose, nginx and HTTPS.

Complete when a fresh clone can start the stack, register, log in and display one database-backed list through HTTPS.

## 5. Complete the health checks, status page, backups and DR module

### Health checks

- [ ] Keep dependency checks for SQL Server and Redis.
- [ ] Add separate liveness and readiness endpoints so a live process can be distinguished from a service ready to receive traffic.
- [ ] Avoid exposing passwords, connection strings, stack traces or other secrets in health responses.

### Status page

- [ ] Add an Angular status page that clearly shows API, SQL Server and Redis state.
- [ ] Show a useful unavailable state when a dependency is stopped.
- [ ] Protect detailed internal diagnostics if they expose operational information.

### Backup and disaster recovery

- [ ] Add a scheduled SQL Server backup job or container.
- [ ] Store `.bak` files in a dedicated persistent backup volume, not inside the database container filesystem.
- [ ] Define backup frequency and retention.
- [ ] Document exact backup and restore commands.
- [ ] Restore a backup into a clean database and verify the recovered records.
- [ ] Record the date and result of the restore test.

Complete when you can demonstrate an unhealthy dependency, status-page reporting, creation of a backup and a successful restore. Only then claim this 1-point module.

## 6. Complete file upload and management

Start this after A has the product model and B has authentication and authorization.

### Backend and storage

- [ ] Agree with A on the file metadata entity and migration; A creates the migration.
- [ ] Create an authenticated upload endpoint.
- [ ] Enforce a documented size limit on both nginx and the API.
- [ ] Validate file content and allowed types; never trust only the extension or submitted MIME type.
- [ ] Generate storage names instead of using user-supplied filenames as paths.
- [ ] Store file metadata, owner, upload time, content type and size.
- [ ] Ensure only the owner or an admin can delete a file.
- [ ] Prevent path traversal and executable-file upload.

### Frontend

- [ ] Add an upload component with progress feedback.
- [ ] Add preview and delete controls.
- [ ] Display validation and authorization failures clearly.

### Verification

- [ ] Test valid files, empty files, oversized files, incorrect extensions, forged MIME types, duplicate names and unauthorized deletion.
- [ ] Confirm uploaded files survive container restarts.

Complete when upload, protected storage, preview and authorized deletion work together. Only then claim this 1-point module.

## 7. Complete TOTP two-factor authentication

Start this after B's ASP.NET Identity login flow is stable.

- [ ] Add an authenticated setup endpoint that creates or resets the authenticator key.
- [ ] Return an `otpauth://` URI and display it as a QR code.
- [ ] Require a valid TOTP code before enabling 2FA.
- [ ] Add the second-factor challenge to login.
- [ ] Generate one-time recovery codes and display them only when created.
- [ ] Add recovery-code login, disable-2FA and regenerate-recovery-code flows.
- [ ] Rate-limit verification attempts and avoid logging codes or authenticator secrets.
- [ ] Test invalid, expired and reused codes, recovery-code reuse and account isolation.

Complete when setup, QR enrollment, login challenge, recovery and disable flows all work. Only then claim this 1-point module.

## 8. Harden the integrated application

- [ ] Test empty fields, invalid formats, SQL injection attempts, XSS payloads and unauthorized requests.
- [ ] Test at least three users at the same time.
- [ ] Check desktop and mobile behavior with C and D.
- [ ] Remove browser console errors and failed network requests.
- [ ] Confirm nginx upload limits match the API's limits.
- [ ] Confirm HTTPS is the only public application entry point.
- [ ] Stop and restart each dependency and document the expected recovery behavior.

Complete when the application fails safely and recovers predictably.

## 9. Maintain GitHub Issues and documentation

- [ ] Use GitHub Issues for task ownership, dependencies, acceptance criteria and PR links.
- [ ] Record important decisions from the team's three weekly syncs.
- [ ] Update the README whenever a service, endpoint, environment variable or startup command changes.
- [ ] Ask every member to write their own README contribution section.
- [ ] Keep planned features clearly separated from implemented features.

This work is continuous; update it alongside each feature instead of leaving it for the final week.

After completing or changing a Role E task, also update [ROLE_E_PRESENTATION.md](ROLE_E_PRESENTATION.md) with the result, evidence, challenge and lesson learned. The presentation must describe only work that can be demonstrated.

## 10. Perform final delivery and defense preparation

- [ ] Clone the project into an empty directory on a clean machine or clean environment.
- [ ] Start it using only the README.
- [ ] Confirm the single GitHub build workflow passes on `main`.
- [ ] Demonstrate the file-management module independently.
- [ ] Demonstrate the TOTP 2FA module independently.
- [ ] Demonstrate health failure, the status page, backup creation and database restoration independently.
- [ ] Confirm no secrets exist in the current tree or Git history.
- [ ] Explain the frontend, backend, SQL Server database and one component written by another member.
- [ ] Remove any incomplete module claim from the README rather than presenting a partial feature as complete.

Role E is finished only when a fresh clone works, the build check passes and all three owned modules can be demonstrated end to end.
