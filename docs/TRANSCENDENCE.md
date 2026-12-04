# ft_transcendence — the project

Roster: [TEAM_PLAN.md](TEAM_PLAN.md). Lectures: [COURSE.md](COURSE.md). Items per person: [Modules.md](Modules.md).

## What we build

**SouqCraft**: a general marketplace on the course's e-commerce app, with one change: a product has an owner, so any user can sell.

| Module | Plain shop | Marketplace |
|---|---|---|
| Seller profile | none | `/sellers/:id`: a seller's page and products |
| Real-time | page reload | online presence, live stock and price |
| Notifications | "your order shipped" | product, order, API key and account events |
| Roles & permissions | admin vs customer | Admin and User; every user can sell |
| File upload | admin uploads photos | every seller uploads their own |
| Data export / import | none | every seller exports and imports their products (ZIP: CSV or JSON + photos) |

Own name, palette and seed data. Credit the course in the README's Resources section.

## Modules — 24 points claimed

| Module | Category | Pts | Owner | Status |
|---|---|---|---|---|
| Frontend + backend framework (Angular + ASP.NET Core) | Web major | 2 | A + C | done |
| Real-time features (SignalR) | Web major | 2 | C | done: live products, stock, price, orders, online dot, reconnect |
| Public API — API key, rate limiting, docs, 5+ endpoints | Web major | 2 | A | done |
| ORM (EF Core) | Web minor | 1 | A | done |
| Advanced search — filters, sorting, pagination | Web minor | 1 | C | done |
| File upload & management | Web minor | 1 | E | done (GIF accepted, design says JPG/PNG/WebP) |
| Custom-made design system — palette, typography, icons, 10+ components | Web minor | 1 | C | built (19 shared components, 68 icons, artifact); README section + demo left |
| Notification system — all create / update / delete | Web minor | 1 | A + C | partly: bell, page, live; 13 of 21 types sent, no order ones |
| Standard user management — profile, avatar, friends + online | UM major | 2 | B | done: friends = follow a shop + Following/Followers page + online dot |
| Advanced permissions — roles, user CRUD | UM major | 2 | B | backend done; admin page in progress; admin edits any product: not built |
| OAuth 2.0 | UM minor | 1 | D | done (test Google end to end) |
| 2FA | UM minor | 1 | E | done (no recovery codes, team choice) |
| 3 languages (EN / FR / AR) | i18n minor | 1 | D | done |
| RTL support | i18n minor | 1 | C | done |
| Support for additional browsers (Firefox, Safari) | i18n minor | 1 | C + E | tests + README left |
| Data export / import (JSON, CSV, XML) | Data minor | 1 | A + C | done: seller page ⋮ menu, ZIP with CSV or JSON + photos (no XML) |
| Health checks, status page, backups & DR | DevOps minor | 1 | E | health, backups, DR done; status page in progress |
| **Stripe payments** | Choice major | 2 | B | done; Stripe keys not passed to `api` in compose |

**Points:** 14 passes, bonus caps at +5, so **19 is the ceiling**; points above it are insurance against a rejected module.
Bonus counts only if the mandatory part is perfect (a manual step in `docker compose up` or a placeholder ToS deletes it).
A half-working module scores 0: cut it from the README rather than claim it.

### Stripe — what earns the 2 points (B)

The course (S16, S18 webhooks, S21 refunds) gives a working checkout. The points come from the payment result arriving **out of band**:

| Build | Why |
|---|---|
| Per-seller order split | one cart, many sellers, one PaymentIntent, sub-orders with their own status |
| Webhook deduplication | Stripe delivers at least once: store processed event IDs |
| Idempotency keys on PaymentIntent | a retry must not charge twice |
| State machine for both orders | webhook before or after the redirect ends in one correct order (the hard part) |
| Reconciliation job | finds intents a webhook never confirmed |
| Webhook signature check | the endpoint is public |
| Refunds (admin, seller) | full lifecycle, not only the happy path |

Defense: lead with the distributed problem, demo by closing the tab mid-payment. Card data never touches our server (Stripe Elements: no PCI scope).

### Two modules on SignalR

Rehearse two separate demos:
- **Real-time**: online dot, live stock and price, visible reconnect.
- **Notifications**: one for every create, update, delete: bell, unread number, page.

## Stack and rules

- .NET API, Angular, SQL Server, Redis; Docker behind nginx with HTTPS; one command `make up`. Versions pinned in the README.
- SQL Server: A configures EF (`UseSqlServer`) and owns every migration; E runs it in Compose with a named volume, migration container and start order; connect by service name `mssql`; SA password is a local, ignored Docker secret.
- `DateTime.UtcNow` everywhere. Search follows the SQL Server collation (keep search tests).
- `docs/course-deltas.md` (A): one line per difference from the course videos.
- No hard-coded UI text: everything through Transloco.
- Logical Tailwind only: `ps- pe- ms- me- text-start text-end`, never `pl- pr- ml- mr- text-left`.
- API contract first (A + B); frontend builds against it.
- One branch per feature, PR into `main`, one reviewer; each member commits in their own name.
- 15-minute sync three times a week; track work in GitHub Issues (the README names it).

## Work the course does not teach

| Task | Owner |
|---|---|
| Docker + compose, one command; HTTPS; `.env` ignored, `.env.example` committed | E |
| Privacy Policy + Terms of Service | D |
| Online status | C + B |
| Profile + avatar | D + E |
| File upload: validation both sides, storage, preview, delete | E |
| OAuth 2.0 | D |
| 2FA | E |
| API key + rate limiting + Swagger | A |
| i18n / RTL | D / C |
| Zero console errors in Chrome; responsive | C |
| README, all sections (each member writes their part) | E |

## Before the defense

- Hardening: no console errors, mobile, validation both sides (empty, wrong format, SQL injection, XSS), three browsers logged in at once.
- README: every required section; clone into an empty folder and run it.
- Rehearse: each person explains their role, their modules and one part they did not write.

## Evaluation traps

| Trap | Who prevents it |
|---|---|
| A member cannot explain their work, or two members tell it differently | everyone; A + E in rehearsal |
| One person makes all the commits | everyone, daily |
| README section missing | E |
| `docker compose up` needs a manual step | E |
| Console errors in the demo | C |
| No HTTPS | E |
| Credentials in git history (Google secret in `.env.example` on `main`: revoke it) | E |
| Privacy Policy / ToS missing or placeholder | D |
| Validation only on the frontend | B + D |
| A claimed module half-works | its owner |
| Two users at once break something | B + C |
