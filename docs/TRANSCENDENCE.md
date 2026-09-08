# ft_transcendence — the project

Roster: [TEAM_PLAN.md](TEAM_PLAN.md). Lecture assignments: [COURSE.md](COURSE.md).

## What we build

A marketplace, on the course's e-commerce domain with one change: a product has an owner, so any user can sell.

That change costs about a day and makes every module make sense:

| Module | Plain shop | Marketplace |
|---|---|---|
| Chat | why would buyers chat? | buyer ↔ seller about an item |
| Profiles + friends | bolted on | follow a seller you trust |
| Real-time notifications | "your order shipped" | new message, item sold, price drop |
| Roles & permissions | admin vs customer | admin / seller / buyer |
| File upload | admin uploads photos | every seller uploads their own |

Give it your own name, palette and seed data. Credit the course in the README's Resources section — the subject requires that section anyway.

## Stack

.NET API, Angular client, PostgreSQL, Redis. All in Docker, behind nginx with HTTPS.

**Versions:** A watches S23 + S24 before anyone starts, then pins the .NET / Angular / Tailwind versions in the README. Everyone uses those exact versions.

### PostgreSQL — A sets this up on day 1, before anyone follows S2

1. Replace `Microsoft.EntityFrameworkCore.SqlServer` with `Npgsql.EntityFrameworkCore.PostgreSQL`.
2. `opt.UseSqlServer(...)` → `opt.UseNpgsql(...)`.
3. Connection string: `Host=postgres;Port=5432;Database=storedb;Username=store;Password=...`, read from `.env`.
4. Delete the `Migrations` folder, then `dotnet ef migrations add InitialCreate`.
5. E adds a pinned `postgres:17-alpine` service with a named volume to compose.

Identity, the repository pattern, the specification pattern and Redis are unaffected.

**Two things break silently.** Nothing warns you at build time.

**Search stops matching.** SQL Server compares strings case-insensitively, PostgreSQL does not. The course's search (S5, lecture 48) uses `.Contains(...)`, so `board` will not find `Board`. Use `EF.Functions.ILike(p.Name, $"%{search}%")`. Search is part of a claimed module.

**`DateTime.Now` throws at runtime.** Npgsql refuses a non-UTC `DateTime` in `timestamp with time zone`. Use `DateTime.UtcNow` everywhere. Make it a review rule.

String sorting follows PostgreSQL's collation, so alphabetical order differs slightly from the videos. Not a bug.

**`docs/course-deltas.md`** — one line for every place the project differs from the video. A owns it. Five people watching the same videos at different speeds need it.

## Modules — 25 points claimed

| Module | Category | Pts | Owner |
|---|---|---|---|
| Frontend + backend framework (Angular + ASP.NET Core) | Web major | 2 | A + C |
| Real-time features (SignalR) | Web major | 2 | C |
| User interaction — chat, profiles, friends | Web major | 2 | D |
| Public API — API key, rate limiting, docs, 5+ endpoints | Web major | 2 | A |
| ORM (EF Core) | Web minor | 1 | A |
| Advanced search — filters, sorting, pagination | Web minor | 1 | C |
| File upload & management | Web minor | 1 | E |
| Notification system — all create / update / delete | Web minor | 1 | A + C |
| Standard user management | UM major | 2 | B |
| Advanced permissions — roles, user CRUD | UM major | 2 | B |
| OAuth 2.0 | UM minor | 1 | D |
| 2FA | UM minor | 1 | E |
| 3 languages (EN / FR / AR) | i18n minor | 1 | D |
| RTL support | i18n minor | 1 | C |
| Data export / import (JSON, CSV, XML) | Data minor | 1 | A |
| Health checks, status page, backups & DR | DevOps minor | 1 | E |
| **Stripe payments** | Choice major | 2 | B |
| **Coupons and promotions** | Choice minor | 1 | D |

### Why 25 when you need 14

14 passes. Bonus caps at 5 more, so **19 validated is the ceiling**. The 6 points above it are insurance against a module being rejected at defense, not extra grade.

Bonus is scored only if the mandatory part is perfect. A `docker compose up` that needs a manual step, or a placeholder ToS page, deletes all 5 bonus points. Priority order: mandatory perfect, then 14, then bonus.

A module that half-works scores 0. If something is not finished, cut it from the README rather than claim it.

**If you run out of time, cut in this order.** Removing the claim from the README is part of cutting it.

1. **Notification system** (1) — the "all create / update / delete actions" bar is strict, and it is your third module riding on SignalR.
2. **Coupons** (1) — a second Module of choice in the same flow as the first carries the most judgement risk on the board.
3. **2FA** (1) — no course support, and OAuth already answers "extra authentication method".
4. **RTL** (1) — only if the logical-properties rule slipped. If you followed it, RTL is nearly free and should be cut last.
5. **Data export / import** (1) — cheap to build, so it goes last.

Cutting all five leaves 20, still above the 19 ceiling.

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

### Coupons — Module of choice, minor, D

No listed module covers discounts. S20 is a challenge brief rather than a walkthrough, so you implement it yourself. Say that at defense.

"Enter a code, subtract 10%" gets rejected as trivial. What makes it a module:

- Rules: percentage or fixed, validity window, total usage cap, per-user cap, minimum order value, scope (site / seller / category).
- A redemption ledger — who redeemed what, when — not a counter that drifts.
- **The server recomputes the total.** Never accept a discounted amount from the client. This is the "buy anything for €0.01" bug.
- Atomic redemption when two users race for the last use of a single-use coupon.
- Re-validation at payment confirmation — a coupon can expire between checkout and webhook.
- Admin and seller CRUD, plus an explicit stacking rule.

Demo it by attacking it: open DevTools, tamper with the total, show the server rejecting it. Ten seconds, and it doubles as evidence for the mandatory both-sides validation item.

**Keep it separate from Stripe.** Coupons are a *cart-level* concern that finishes before payment starts — payment consumes a computed total and knows nothing about coupons. D demos coupons, B demos payments. Two owners, two demos, two modules.

Build it in week 7. It is small and self-contained.

## Two rules to set in week 1

Both protect claimed modules, and both get three times more expensive if you wait.

**No hardcoded user-facing text.** Every string goes through the translation function from the first component. Use a runtime i18n library (Transloco or ngx-translate) — the module requires a language switcher, and Angular's build-time i18n means one build per language.

**Logical Tailwind properties only.** `ps-` / `pe-` / `ms-` / `me-` / `text-start` / `text-end`. Never `pl-` / `pr-` / `ml-` / `mr-` / `text-left`.

Followed from the start, i18n and RTL cost about 2 days each. Retrofitted in week 7, about a week each.

## Three modules on one technology

Real-time features, chat, and notifications all run on SignalR. That is 5 points on one stack, and an evaluator may ask whether it is one feature claimed three times. Rehearse three separate demos:

- **User interaction** — the chat itself: buyer ↔ seller conversation, history, friends, profiles.
- **Real-time features** — not chat: online presence, live stock and price updates, visible reconnection after connection loss.
- **Notification system** — the EF Core interceptor firing on create, update and delete.

## Work the course does not teach

| Task | Owner |
|---|---|
| Docker + compose, one command | E |
| HTTPS on the deployed app | E |
| `.env` ignored, `.env.example` committed | E |
| Privacy Policy + Terms of Service pages | D |
| Chat, friends, online status | D + B |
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

**One 15-minute sync, three times a week.** Track it in GitHub Issues or Trello — the README must name the tool.

## Phases

| Phase | Work |
|---|---|
| **0 — Days 1–3** | Pin versions. Repo and branch rules. API contract. A: Postgres swap + `course-deltas.md`. E: postgres + redis containers. Add the seller to the product. Set the i18n and RTL rules. Everyone starts the common core. |
| **1 — Weeks 1–2** | Track base sections. E builds the walking skeleton. |
| **2 — Weeks 3–5** | Split sections. Real endpoints, real pages. Search, permissions, public API, user management. i18n and RTL go here, not later. |
| **3 — Week 6** | SignalR: chat, presence, notifications. File upload. OAuth + 2FA. Health checks + backups. B starts Stripe. |
| **4 — Week 7** | Coupons. Hardening: console clean, mobile, validation on both sides tested with empty fields, wrong formats, SQL injection and XSS. Privacy Policy + ToS. Three browsers logged in at once. |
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
