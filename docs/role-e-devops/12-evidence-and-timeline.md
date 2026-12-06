# 12 — Evidence, timeline, verification, and presentation material

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Application integration](11-application-integration.md)

## How attribution was established

The audit used the current team plans, tracked source, working-tree changes, and Git history reachable from `7f0336ae484e5ca8d4c891f5ddbcfd75c91ef602`. The presentation abbreviates that revision to `7f0336ae`.

The local Git identity is `ilyas` / `meslakiami@gmail.com`. Related author entries in the history are `Ilyas Meslakiam` school addresses and the `meslakiam` GitHub noreply identity. The case-insensitive author selection `ilyas\|meslaki` finds 41 non-merge and 22 merge commits reachable from this revision.

Non-merge path changes were enumerated with root-aware `git diff-tree --no-renames`. This deliberately preserves old and replacement paths separately. Combined diffs of personal merge commits add evidence for resolutions that differ from all parents, including the current `AdminAccountSeeder.cs` path absent from the non-merge inventory. The result is 264 historical paths: 192 present and 72 absent.

Merge commits also bring in teammates' work. Their full first-parent file lists are not treated as independent personal implementation. Combined-diff participation establishes integration/resolution evidence rather than sole authorship. Broad non-merge synchronization commits and generated scaffolding also need that distinction.

Changes only on other branches are outside the delivered-HEAD inventory. Existing local edits to presentation files and untracked exports/previews were preserved; authorship of their uncommitted content is not inferred. The file catalogs describe the existing tracked presentation artifacts, with their source-generation relationship, without regenerating them.

## Read the evidence for one file

Each catalog entry supplies a source link when present, purpose, related technical chapter, and commit operation evidence. Operations are `A` added, `M` modified, `D` deleted, and `R` combined merge-resolution evidence. A path can appear as added in a broad sync/import commit without having been independently written by that commit's author.

Use these commands from the repository root, replacing placeholders with the selected entry:

```bash
git show --stat COMMIT
git show COMMIT -- path/to/file
git log --follow -- path/to/file
git blame -- path/to/file
git show --cc MERGE_COMMIT -- path/to/file
git show COMMIT:path/to/removed-file
git show COMMIT^:path/to/removed-file
```

For a deletion commit, the removed file normally exists in the parent, so use `COMMIT^:path`. For earlier additions/modifications use `COMMIT:path`. `git blame` attributes surviving lines; it does not fully capture deleted code, design work, reviews, or collaboration.

## Verification performed for this documentation

| Check | Result | Scope |
| --- | --- | --- |
| `bash scripts/test-infisical-core-secrets.sh` | Passed | Synthetic secret retrieval, validation, preservation, modes, redaction, and CI-fixture guard |
| `bash scripts/test-infisical-stripe.sh` | Passed | Synthetic enabled/disabled Stripe fetch, formats, preservation, modes, and redaction |
| `bash -n` / `sh -n` selected by script shebang | Passed for 15 scripts | Script syntax, not runtime side effects |
| `docker compose config --quiet` | Passed | Configuration resolution; no config values printed |
| New Markdown relative links and fragments | Checked by a local validator | Newly created presentation/chapter/catalog navigation and source targets |
| Historical-path catalog coverage | Checked against extracted Git inventory | Exactly one reference entry for each selected historical path |

The documentation task did not rebuild application images, start services, fetch live credentials, change `.env`, upload a file, run an OAuth/payment flow, restore a database, execute cleanup targets, send notifications, or verify live GitHub checks/branch rules. Existing guides may describe earlier runtime exercises; they are not new test results from this task.

## Existing presentation artifacts

The tracked `presentations/souqcraft` directory already contains introduction and extended project/DevOps decks in ODP, PPTX, and PDF, plus previews. `ba95dc19` added them together with the Python source and defense guide.

[build_deck.py](../../presentations/souqcraft/source/build_deck.py) writes editable ODP slide shapes and presenter notes using Python's standard library. Its default mode produces a five-slide introduction; `--extended` selects nine slides including team/DevOps coverage. PPTX/PDF conversion is a separate LibreOffice step described by its source comments. These exports are derived deliverables, not separate application implementations.

The new Markdown presentation is the linked technical contribution record requested here. It complements the existing deck assets and [PM defense guide](../PM_DEVOPS_DEFENSE_GUIDE.md). The repository README links to it, and a narrowly scoped `.gitignore` exception permits `docs/ROLE_E_PRESENTATION.md` to be tracked despite the existing general ignore rule for that filename.

## Suggested presentation timing

| Time | Topic | Reference |
| --- | --- | --- |
| 1 minute | Product and personal role | [01](01-role-and-architecture.md) |
| 2 minutes | Startup, networks, and persistent state | [02](02-containers-and-startup.md), [03](03-environments-and-commands.md), [04](04-https-and-networking.md) |
| 2 minutes | Secret flow and Data Protection | [05](05-secrets-and-identity.md) |
| 1 minute | CI and request limits | [06](06-ci-and-collaboration.md), [07](07-api-protection-and-docs.md) |
| 2 minutes | Product/avatar upload implementation | [08](08-uploads-and-file-management.md) |
| 2 minutes | Backup/recovery scope and health | [09](09-backups-and-recovery.md), [10](10-health-and-status.md) |
| 1 minute | Integration and evidence | [11](11-application-integration.md), this chapter |

## Questions to rehearse

1. Why do the migration and client containers exit successfully?
2. Which data survives `down`, `fclean`, and replacement of just the API container?
3. Why do trusted forwarded headers matter for rate limiting and Google redirects?
4. Why are the TLS certificate, Data Protection certificate, and generated key ring separate?
5. What happens when secret retrieval or certificate-pair validation fails?
6. What prevents one user replacing another user's product images/avatar?
7. What happens if filesystem writing succeeds and database saving fails?
8. How does a successful SQL backup differ from demonstrated full recovery?
9. Which persistent state is absent from the current disaster archive?
10. Why can `/health` return healthy while `/health/status` returns `503`?
11. What does CI prove, and which runtime behaviors still need separate evidence?
12. Which recorded paths are shared integration or generated artifacts?

<!-- The commit tables below are generated from the inspected local history. -->

## Non-merge contribution timeline

These 41 commits are reachable from the reviewed HEAD. Titles are retained as recorded, including spelling and historical completion claims; the technical chapters assess current behavior independently.

| Commit | Date | Recorded subject |
| --- | --- | --- |
| <a id="commit-08bfee82"></a>`08bfee82` | 2026-09-12 | Add Discord PR notifications |
| <a id="commit-172baba9"></a>`172baba9` | 2026-09-12 | Add Discord PR notifications |
| <a id="commit-572edfe3"></a>`572edfe3` | 2026-09-12 | testing PR |
| <a id="commit-5c9c6f71"></a>`5c9c6f71` | 2026-09-12 | removing the test file |
| <a id="commit-7b9f26a5"></a>`7b9f26a5` | 2026-09-12 | testing PR |
| <a id="commit-7d913d55"></a>`7d913d55` | 2026-09-15 | in progress: build api dockerfile and docker compose |
| <a id="commit-3a1e8b2e"></a>`3a1e8b2e` | 2026-09-22 | sync DevOpsLearn with main backend infrastructure |
| <a id="commit-926f8a3b"></a>`926f8a3b` | 2026-09-24 | add stack versions file to track the project stack version |
| <a id="commit-9e14acb3"></a>`9e14acb3` | 2026-09-24 | devops: build back end and frontend and nginx containers |
| <a id="commit-e38514f3"></a>`e38514f3` | 2026-09-24 | merge to main |
| <a id="commit-c63cc1f4"></a>`c63cc1f4` | 2026-10-10 | fix the closed PR |
| <a id="commit-20795414"></a>`20795414` | 2026-10-12 | add controllers, and change secrets and cert generated (fixed pull closed PR) |
| <a id="commit-df6f5ac7"></a>`df6f5ac7` | 2026-10-14 | ci: validate Compose and build deployment images |
| <a id="commit-486bbf96"></a>`486bbf96` | 2026-10-16 | add product endpoint (get and getbyid post) |
| <a id="commit-ce4f709a"></a>`ce4f709a` | 2026-10-19 | fix angular file size limit |
| <a id="commit-6893d17e"></a>`6893d17e` | 2026-10-24 | add rate limitting |
| <a id="commit-6642548b"></a>`6642548b` | 2026-10-26 | devops: add rate limitting (check all ips combined) |
| <a id="commit-6651bc3c"></a>`6651bc3c` | 2026-10-27 | Devops: add openapi and swagger middleware |
| <a id="commit-2a17d4d6"></a>`2a17d4d6` | 2026-11-02 | feat(devops): add configurable daily database backups |
| <a id="commit-a41358a4"></a>`a41358a4` | 2026-11-05 | Devops: backup recovery |
| <a id="commit-f5e1a7ad"></a>`f5e1a7ad` | 2026-11-05 | test lastused |
| <a id="commit-64f96453"></a>`64f96453` | 2026-11-06 | http |
| <a id="commit-2e8bef74"></a>`2e8bef74` | 2026-11-07 | Devops: disaster recovery(need to be tested) |
| <a id="commit-741d39dc"></a>`741d39dc` | 2026-11-07 | Devops: disaster recovery(in progress) |
| <a id="commit-cc826d6f"></a>`cc826d6f` | 2026-11-07 | update .gitignore |
| <a id="commit-2f90b96a"></a>`2f90b96a` | 2026-11-09 | Devops: disaster revovery(finish) |
| <a id="commit-615840b0"></a>`615840b0` | 2026-11-09 | DEvops: merge Disaster recovery with main |
| <a id="commit-c4bfb7a7"></a>`c4bfb7a7` | 2026-11-11 | Devops: add volume for data protection, and encript it with certificate |
| <a id="commit-e669b3fa"></a>`e669b3fa` | 2026-11-15 | Devops: upload images in product, and avatar |
| <a id="commit-31f98f40"></a>`31f98f40` | 2026-11-16 | Devops: add to github action (in pr merge with main first then make) |
| <a id="commit-4dc0ff8f"></a>`4dc0ff8f` | 2026-11-19 | remove .env-example for .ignore |
| <a id="commit-71ea42e6"></a>`71ea42e6` | 2026-11-19 | Devops: add google var to env |
| <a id="commit-aedecbc4"></a>`aedecbc4` | 2026-11-19 | Devops: add google outh client id and secret to env and nginx |
| <a id="commit-12fbc2d9"></a>`12fbc2d9` | 2026-11-21 | merge with main |
| <a id="commit-649b6e6d"></a>`649b6e6d` | 2026-11-23 | Devops: add admin user data into docker && seed and create the admin at the start |
| <a id="commit-61eb421f"></a>`61eb421f` | 2026-11-25 | add secret manager(infisical), add google auth secrets to infisical |
| <a id="commit-1d0212d3"></a>`1d0212d3` | 2026-11-28 | add infisical and stripe |
| <a id="commit-23f804e0"></a>`23f804e0` | 2026-11-30 | Add development and production environment startup |
| <a id="commit-a8dae1de"></a>`a8dae1de` | 2026-11-30 | Devops: add statue page (not comlited yet) |
| <a id="commit-2f32925f"></a>`2f32925f` | 2026-12-04 | Devops: add healthcheck status page |
| <a id="commit-ba95dc19"></a>`ba95dc19` | 2026-12-04 | presentation |

## Merge and integration timeline

The 22 personal merge commits below demonstrate integration/review activity. Combined paths list only files changed relative to all merge parents, not all incoming teammate changes. An empty combined list does not mean no integration work occurred.

| Commit | Date | Recorded subject | Combined-diff paths |
| --- | --- | --- | --- |
| <a id="commit-a48f43c9"></a>`a48f43c9` | 2026-09-24 | Merge remote-tracking branch 'origin/main' into DevOps | No combined path changes |
| <a id="commit-83a7c137"></a>`83a7c137` | 2026-10-16 | Merge branch 'DevOps' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-d7b4bd98"></a>`d7b4bd98` | 2026-10-16 | Merge branch 'main' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-f3ff8134"></a>`f3ff8134` | 2026-10-27 | merge rate limitting with main | No combined path changes |
| <a id="commit-bf587235"></a>`bf587235` | 2026-11-02 | Merge pull request #27 from meslakiam/feat/delivery-methods | No combined path changes |
| <a id="commit-84bf914b"></a>`84bf914b` | 2026-11-05 | Merge branch 'main' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-6e22efdf"></a>`6e22efdf` | 2026-11-07 | Merge branch 'main' into Notif | `backend/API/Program.cs` |
| <a id="commit-d144c9d7"></a>`d144c9d7` | 2026-11-07 | Merge branch 'main' of github.com:meslakiam/ft_transcendence into DevOps | `.gitignore` |
| <a id="commit-9705cd9d"></a>`9705cd9d` | 2026-11-15 | Devops: merge pload with main | `.gitignore`, `backend/API/Controllers/AccountController.cs`, `backend/API/Controllers/CartController.cs`, `backend/API/Program.cs`, `backend/Core/Entities/AppUser.cs`, `backend/Infrastructure/Data/StoreContext.cs`, `backend/Infrastructure/Migrations/StoreContextModelSnapshot.cs` |
| <a id="commit-3875791b"></a>`3875791b` | 2026-11-16 | Merge branch 'main' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-d6e9ac99"></a>`d6e9ac99` | 2026-11-16 | Merge branch 'DevOps' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-1356adb8"></a>`1356adb8` | 2026-11-23 | Merge branch 'DevOps' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-3d5e91aa"></a>`3d5e91aa` | 2026-11-23 | add admin data into env and secrets | `README.md`, `backend/API/Program.cs`, `backend/API/Services/AdminAccountSeeder.cs` |
| <a id="commit-90a01e8a"></a>`90a01e8a` | 2026-11-25 | Merge branch 'main' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-ecccb83c"></a>`ecccb83c` | 2026-11-28 | Merge branch 'main' of github.com:meslakiam/ft_transcendence into DevOps | `backend/API/Program.cs`, `backend/API/Services/AdminAccountSeeder.cs` |
| <a id="commit-993839eb"></a>`993839eb` | 2026-11-30 | Merge remote-tracking branch 'origin/main' into DevOps | `backend/API/Extensions/RateLimitingExtensions.cs`, `backend/API/Program.cs` |
| <a id="commit-1b88f316"></a>`1b88f316` | 2026-12-03 | Merge branch 'main' of github.com:meslakiam/ft_transcendence into DevOps | `nginx/nginx.conf` |
| <a id="commit-838c5070"></a>`838c5070` | 2026-12-03 | Merge branch 'Stripe-setup-devops' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-167ab82f"></a>`167ab82f` | 2026-12-04 | Merge pull request #200 from meslakiam/backend-devops | `docs/services/STRIPE_TEST_SETUP.md` |
| <a id="commit-6d9f593b"></a>`6d9f593b` | 2026-12-04 | Merge branch 'DevOps' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-7f0336ae"></a>`7f0336ae` | 2026-12-04 | Merge branch 'DevOps' of github.com:meslakiam/ft_transcendence into DevOps | No combined path changes |
| <a id="commit-95181fee"></a>`95181fee` | 2026-12-04 | Merge pull request #199 from meslakiam/Stripe-setup-devops | No combined path changes |
