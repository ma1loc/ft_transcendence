# ft_transcendence — the project

Roster: [TEAM_PLAN.md](TEAM_PLAN.md). Lecture assignments: [COURSE.md](COURSE.md).

## What we build

**SouqCraft**: a general marketplace, on the course's e-commerce domain with one change: a product has an owner, so any user can sell.

That change costs about a day and makes every module make sense:

| Module | Plain shop | Marketplace |
|---|---|---|
| Seller profile | none | `/sellers/:id`: a seller's page and products |
| Real-time | page reload | online presence, live stock and price |
| Notifications | "your order shipped" | product, order, API key and account events |
| Roles & permissions | admin vs customer | Admin and User; every user can sell |
| File upload | admin uploads photos | every seller uploads their own |

### What we leave out (team decision, 2026-11-20)

| Left out | Module | Pts |
|---|---|---|
| Chat, friends | User interaction (Web major) | 2 |
| Coupons and promotions | Module of choice (minor) | 1 |

Not in the README, not in the demo. Claimed points: 25 → 22.

Give it your own name, palette and seed data. Credit the course in the README's Resources section — the subject requires that section anyway.

## Stack

.NET API, Angular client, SQL Server, Redis. All in Docker, behind nginx with HTTPS.

**Versions:** A watches S23 + S24 before anyone starts, then pins the .NET / Angular / Tailwind versions in the README. Everyone uses those exact versions.

### SQL Server — A and E set this up on day 1

1. A configures `Microsoft.EntityFrameworkCore.SqlServer` and `UseSqlServer(...)`.
2. E runs SQL Server in Docker Compose and gives it a persistent named volume.
3. The API and migration job connect through the Compose service name `mssql`, never `localhost`.
4. The SA password is generated locally, ignored by Git and mounted as a Docker secret. It must not be committed or placed directly in Compose.
5. A owns and generates every EF Core migration. E owns the migration container and startup ordering.

Use `DateTime.UtcNow` throughout the application so stored timestamps have one unambiguous timezone. Search behavior follows the configured SQL Server collation; keep search tests so case handling remains intentional.

**`docs/course-deltas.md`** — one line for every place the project differs from the video, such as Docker instead of Azure or marketplace-specific behavior. A owns it. Five people watching the same videos at different speeds need it.

## Modules — 24 points claimed

| Module | Category | Pts | Owner |
|---|---|---|---|
| Frontend + backend framework (Angular + ASP.NET Core) | Web major | 2 | A + C |
| Real-time features (SignalR) | Web major | 2 | C |
| Public API — API key, rate limiting, docs, 5+ endpoints | Web major | 2 | A |
| ORM (EF Core) | Web minor | 1 | A |
| Advanced search — filters, sorting, pagination | Web minor | 1 | C |
| File upload & management | Web minor | 1 | E |
| Custom-made design system — palette, typography, icons, 10+ components | Web minor | 1 | C |
| Notification system — all create / update / delete | Web minor | 1 | A + C |
| Standard user management | UM major | 2 | B |
| Advanced permissions — roles, user CRUD | UM major | 2 | B |
| OAuth 2.0 | UM minor | 1 | D |
| 2FA | UM minor | 1 | E |
| 3 languages (EN / FR / AR) | i18n minor | 1 | D |
| RTL support | i18n minor | 1 | C |
| Support for additional browsers (Firefox, brave) | i18n minor | 1 | C + E |
| Data export / import (JSON, CSV, XML) | Data minor | 1 | A |
| Health checks, status page, backups & DR | DevOps minor | 1 | E |
| **Stripe payments** | Choice major | 2 | B |

Left out: User interaction (chat, friends, 2) and Coupons (1). See "What we leave out".

### Why 24 when you need 14

14 passes. Bonus caps at 5 more, so **19 validated is the ceiling**. The 5 points above it are insurance against a module being rejected at defense, not extra grade.

Bonus is scored only if the mandatory part is perfect. A `docker compose up` that needs a manual step, or a placeholder ToS page, deletes all 5 bonus points. Priority order: mandatory perfect, then 14, then bonus.

A module that half-works scores 0. If something is not finished, cut it from the README rather than claim it.

**If you run out of time, cut in this order.** Removing the claim from the README is part of cutting it.

1. **Notification system** (1) — the "all create / update / delete actions" bar is strict, and it is your second module riding on SignalR.
2. **2FA** (1) — no course support, and OAuth already answers "extra authentication method".
3. **RTL** (1) — only if the logical-properties rule slipped. If you followed it, RTL is nearly free and should be cut last.
4. **Data export / import** (1) — cheap to build, so it goes last.

Coupons were on this list; they are already cut. Cutting all four leaves 20, one above the 19 ceiling: cut only what does not work.

### Stripe — Module of choice, major, B

No listed module covers payments. The course gives you S16, the webhook lectures in S18, and refunds in S21.

The video builds a working checkout. The 2 points come from handling the payment result arriving **out of band**. Budget the video plus about a week for this, none of which the course covers:

| Build | Why it matters |
|---|---|
| Per-seller order split | One cart, three sellers, one PaymentIntent, sub-orders each with their own status. Follows from the marketplace and is unmistakably yours. |
| Webhook idempotency | Stripe delivers at-least-once. Store processed event IDs, or one payment creates two orders. |
| Idempotency keys on PaymentIntent creation | A retried request must not charge twice. |
| Order state machine tolerant of both orderings | The webhook can arrive before or after the browser redirect. Both paths converge on one correct order. This is the hard part — lead with it. |
| Reconciliation job | Polls Stripe for intents your database never confirmed, for when a webhook never arrives. |
| Webhook signature verification | Your endpoint is public. Without it, anyone can POST "payment succeeded". |
| Admin refund flow | From S21. Makes it a full lifecycle rather than a happy path. |

At defense, lead with the distributed-systems problem, not the checkout form: the payment result does not come back through the user's browser, so an at-least-once, out-of-order event stream has to converge on one correct order. Demo it by killing the browser tab mid-payment and showing the order still complete.

Card data never touches your server — Stripe Elements and confirmation tokens keep you out of PCI scope. Know this; evaluators ask.

### Coupons — cut (2026-11-20)

Not built. Payment uses the cart total as it is; there is no discount step.

### Finishing two claimed modules (2026-11-21)

Plans: `AI-md-files/to_compelet_ft_t/` (order in `00-ORDER.md`).

| Module | Missing part | Plan |
|---|---|---|
| Standard user management | "add other users as friends and see their online status" | Shop followers: Follow / Unfollow a seller's shop, a Following page, an online dot on the shops you follow. Backend B (migration A), page + button D, online dot C. |
| Advanced permissions | a clear "different actions per role" | An admin can edit and delete any user's product. Backend B, frontend C. |

Risk: the subject says friends; followers are one-way. If evaluators may refuse it, make it two-way ("Follow back" = friends).

### Extra modules we can add (2026-11-21)

Added to the claimed list (2026-11-21): **Custom-made design system** (Web minor, 1) and **Support for additional browsers** (minor, 1). Claimed points: 22 → 24.

Before these two, our plans claimed 22 points, and the grade stops at 19 (14 to pass plus 5 bonus). So a new module does not raise the grade. It replaces a module that fails at the defense.

**1. Custom-made design system: almost free, recommended**

The subject asks for a color palette, typography, icons, and at least 10 reusable components. We already have all four:

| Needed | What we have |
|---|---|
| Palette | Sections 01–11 and 17 of the design artifact: tokens, color roles, status colors, contrast, dark mode. |
| Typography | Section 12. |
| Icons | Section 15, with 68 SVG icons in the design and 62 in the app. |
| 10+ components | 19 in `shared/`: button, icon-button, input, checkbox, radio, separator, menu, lists, avatar, toast, dialog-host, confirmation-dialog, alert, paginator, empty-state, qty-stepper, order-summary, error-page, icon. |

The work left is a README section and a defense demo of the artifact. Owner: C, who built most of it.

**2. Support for additional browsers: small** (Accessibility and Internationalization, minor, 1 point)

- Test every page in Firefox and Safari, then fix what breaks. Edge does not count as different, because it runs on the same engine as Chrome.
- Write the browser-specific limitations in the README.
- It fits the week 7 hardening, when we already test three browsers. Owner: C or E.

**3. Medium options, only if someone has time**

- **PWA** (Web minor, 1): Angular's own tool adds the install file and a service worker. Offline mode would only show cached pages.
- **GDPR** (Data minor, 1): our data export plan covers part of it. It still needs "delete my account" (admin soft delete is planned), and confirmation emails, which means sending email, which we do not do yet.
- **Monitoring with Prometheus and Grafana** (DevOps major, 2): mostly setup work for E, but it is a full major.

**4. Already designed, but cut: User interaction** (Web major, 2)

- The `messages.html` chat design exists, and the profile page is planned.
- It still needs a two-way friends system, not the one-way followers we plan. With two-way friends, one feature would also cover the friends part of standard user management.
- We cut it on 2026-11-20 because chat is big.

**Advice:** add the design system point now, and plan additional browsers for the hardening week.

## Two rules to set in week 1

Both protect claimed modules, and both get three times more expensive if you wait.

**No hardcoded user-facing text.** Every string goes through the translation function from the first component. Use a runtime i18n library (Transloco or ngx-translate) — the module requires a language switcher, and Angular's build-time i18n means one build per language.

**Logical Tailwind properties only.** `ps-` / `pe-` / `ms-` / `me-` / `text-start` / `text-end`. Never `pl-` / `pr-` / `ml-` / `mr-` / `text-left`.

Followed from the start, i18n and RTL cost about 2 days each. Retrofitted in week 7, about a week each.

## Two modules on one technology

Real-time features and notifications both run on SignalR. That is 3 points on one stack, and an evaluator may ask whether it is one feature claimed twice. Rehearse two separate demos:

- **Real-time features** — online presence, live stock and price updates, visible reconnection after connection loss.
- **Notification system** — a notification for every create, update and delete: the bell, its unread number, and the notifications page.

## Work the course does not teach

| Task | Owner |
|---|---|
| Docker + compose, one command | E |
| HTTPS on the deployed app | E |
| `.env` ignored, `.env.example` committed | E |
| Privacy Policy + Terms of Service pages | D |
| Online status (presence) | C + B |
| Profile page + avatar | D + E |
| File upload — validation both sides, storage, preview, delete | E |
| OAuth 2.0 | D |
| 2FA | E |
| API key + rate limiting + Swagger docs | A |
| i18n, RTL | D, C |
| Zero console errors in Chrome | C |
| Responsive on desktop and mobile | C |
| README, all required sections | E, each member writes their own part |

A credential found anywhere in git history is immediate failure. Missing or placeholder Privacy Policy / ToS is rejection.

## Team rules

**API contract on day 1.** A and B write the endpoint list and DTO shapes before writing code. C and D build against mocks.

**One branch per person, PR into `main`, one reviewer.** Commit in your own name, in real sentences, regularly. The evaluation checks that commits come from every member.

**Migrations only from A.**

**Walking skeleton before features.** By the end of week 2: `docker compose up`, site on HTTPS, register, log in, one list page from the database. Teams that containerize last, fail.

**One 15-minute sync, three times a week.** Track work and decisions in GitHub Issues — the README must name the tool.

## Phases

| Phase | Work |
|---|---|
| **0 — Days 1–3** | Pin versions. Repo and branch rules. API contract. A: SQL Server EF configuration, migrations and `course-deltas.md`. E: SQL Server + Redis containers. Add the seller to the product. Set the i18n and RTL rules. Everyone starts the common core. |
| **1 — Weeks 1–2** | Track base sections. E builds the walking skeleton. |
| **2 — Weeks 3–5** | Split sections. Real endpoints, real pages. Search, permissions, public API, user management. i18n and RTL go here, not later. |
| **3 — Week 6** | SignalR: presence, live stock and price, notifications. File upload. OAuth + 2FA. Health checks + backups. B starts Stripe. |
| **4 — Week 7** | Hardening: console clean, mobile, validation on both sides tested with empty fields, wrong formats, SQL injection and XSS. Privacy Policy + ToS. Three browsers logged in at once. |
| **5 — Week 8** | README. Clone from scratch into an empty folder and run it. Defense rehearsal: each person explains their role, their modules, and one part they did not write. |

## Evaluation traps

| Trap | Prevented by |
|---|---|
| A member cannot explain their contribution | everyone — that is what the common core is for |
| Two members cannot explain the project coherently | A + E, in rehearsal |
| Git history shows one person committing everything | everyone, daily |
| README missing a required section | E |
| `docker compose up` needs manual steps | E |
| Console errors during the demo | C |
| No HTTPS | E |
| Credentials in git | E — check history, not just current files |
| Privacy Policy / ToS missing or placeholder | D |
| Validation only on the frontend | B + D |
| A claimed module half-works | its owner |
| Multi-user breaks with two simultaneous users | B + C |
