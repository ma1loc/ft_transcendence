# 06 — Continuous integration and collaboration automation

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Secrets](05-secrets-and-identity.md) · Next: [API protection](07-api-protection-and-docs.md)

## Presentation message

“I added automated checks so reviewers can see whether changes compile and whether the deployment definitions build, and automated notifications so the team can follow pull-request activity.”

Evidence includes `08bfee82`, `172baba9`, `c63cc1f4`, `df6f5ac7`, and `31f98f40`, followed by secret/deployment workflow updates.

## When the build runs

[build.yml](../../.github/workflows/build.yml) runs for selected pull-request events targeting `main` and pushes to `main`. Draft PRs are skipped by the job condition. A concurrency group cancels superseded runs for the same PR/ref. The workflow requests read-only repository contents permission.

Both jobs check out the PR head/full history and merge current `origin/main` into the temporary runner checkout for PR events. That checks integration with the latest base. The runner's merge is not pushed back to the contributor's branch.

## The two jobs

| Job | Steps | What success establishes |
| --- | --- | --- |
| Backend and frontend build | Set up .NET 10; restore/build backend Release; set up Node 22; `npm ci`; Angular production build | Source compiles with the selected dependencies/toolchain |
| Docker and Compose validation | Run two synthetic secret tests; copy development template; prepare disposable CI secret fixtures; validate Compose; build `api`, `ef-update`, `client`, `nginx`, `mssql` | Tested provisioning behavior, resolvable deployment configuration, and successful builds for those selected image targets |

The Docker job uses Compose builds so build contexts, Dockerfile paths, and targets are exercised. Its image-build list does not explicitly build the `backup` target. It does not start SQL Server, execute EF migrations, verify Nginx routes, exercise checkout, or run a restore.

The workflow is CI/build validation. It contains no automatic deployment/publishing job. Branch protection and required check settings live outside this file and were not inspected.

## Why disposable secret fixtures exist

[prepare-ci-secrets.sh](../../scripts/prepare-ci-secrets.sh) requires `CI=true` and refuses an existing `secrets/` directory. It creates disposable passwords and short-lived certificate pairs for build/configuration checks. Those are synthetic fixtures rather than fetched environment credentials.

The core-secret regression script creates a temporary mock Docker CLI and certificate fixtures. The Stripe test creates a temporary mock Infisical CLI. They inspect results and failures without live provider access. This keeps credential handling testable on a clean runner.

## PR and review notifications

[discord-pr.yml](../../.github/workflows/discord-pr.yml) handles PR opened/reopened/closed/review-requested events and submitted reviews. It builds a message containing the PR title, author, branch direction, and URL, then posts through a GitHub Actions secret named `DISCORD_WEBHOOK_URL`.

The file demonstrates notification automation. It does not establish that the repository secret exists or that a particular notification was delivered. This documentation task did not send a Discord message or run that workflow.

## Defense questions

**Why use `npm ci`?** It installs the lockfile-defined dependency set and fails when package metadata is inconsistent with the lockfile.

**Why merge `main` in CI?** A branch can compile alone but conflict or fail when integrated with current team changes.

**Does green CI prove deployment works?** It proves the checks executed there. These jobs build/configure selected components without running the full stack.

**Why mock the secret provider?** The tests can exercise invalid/missing values and verify preservation/redaction without depending on a live account.

File-by-file explanations: [Infrastructure catalog](13-files-infrastructure.md).
