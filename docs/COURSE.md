# The course — who watches what

Find your letter in [TEAM_PLAN.md](TEAM_PLAN.md), then read your block below.

254 lectures exist. You watch between 45 and 110 of them.

## How to watch

**Use the per-section source code.** The course ships a starting snapshot for every section (S1, lecture 4). Download the snapshot for *your* section instead of building from lecture 1. That is how D starts S15 without having built S9–S14.

**Code along in a scratch repo. Then write it again in the team repo, yourself.** Pasted code you cannot explain fails the defense.

**Log deviations** in `docs/course-deltas.md` — for example, Docker instead of Azure and any course code changed to fit the marketplace.

## Skip

| Section | Why |
|---|---|
| S19 — Publishing to Azure | You deploy with Docker. E watches 4 lectures (213, 214, 220, 223). Everyone else skips it. |

Everything else is assigned below.

## Everyone watches these 41

| Section | Lectures | |
|---|---|---|
| S1 — Introduction | 4 | Setup, and where to get the per-section source code |
| S2 — API Basics | 13 | .NET layout, entity, EF, first controller |
| S7 — Angular Setup | 7 | Angular project, HTTPS in dev, Tailwind + Material |
| S8 — Angular Basics | 11 | Components, HTTP, observables, TypeScript, zoneless |
| S10 — Angular Routing | 6 | Routes, route params |

S2 lectures 10–11 cover SQL Server. Follow the EF Core and database concepts, but use the team's Docker Compose SQL Server service instead of creating a separate unmanaged local database.

**Why everyone:** the evaluator asks *each* member to explain the frontend, the backend and the database, and asks two different members to explain the whole project. A DevOps person who cannot explain a component costs the team points.

---

## A — 99 lectures

| Section | Lectures | |
|---|---|---|
| Common core | 41 | |
| S3 — API Architecture | 10 | Repository pattern, seeding, filtering, sorting |
| S6 — Error handling | 6 | Exception middleware, validation responses, CORS |
| S4 — Specification pattern | 14 | |
| S5 — Pagination & search | 8 | |
| S12 — Redis | 8 | |
| S17 — lectures 184–190 | 7 | Order aggregate, entity config, Unit of Work |
| S22 — lectures 243–246 | 5 | Caching |
| S23 + S24 | 6 | **Watch first.** Pin the versions before anyone starts. |

**Your S17 half is the schema and the transaction boundary.** You own migrations, so you own this. Hand off to B at the controller.

If you fall behind, drop S22 caching. It earns no points and is not mandatory.

---

## B — 109 lectures

| Section | Lectures | |
|---|---|---|
| Common core | 41 | |
| S3 — API Architecture | 10 | |
| S6 — Error handling | 6 | |
| S14 — Identity | 12 | Auth, register, user endpoints |
| S16 — Checkout & Stripe | 24 | |
| S17 — lectures 191–197 | 7 | Order controller, queries, eager loading, DTO shaping |
| S18 — lectures 204–205 | 2 | Webhook endpoint, Stripe CLI |
| S18 — lecture 206 | 1 | SignalR on the API |
| S21 — lectures 226–231 | 6 | Roles, admin controller, refunds |

You are the heaviest watcher and you carry the most module points. If it gets tight, S21's backend half can move to A.

**S16 is half the job.** The out-of-band work that the 2 points actually rest on is in [TRANSCENDENCE.md](TRANSCENDENCE.md). D pairs with you on the checkout stepper UI.

**OAuth and the friends system have no lectures.** That work is invented from scratch.

---

## C — 86 lectures

| Section | Lectures | |
|---|---|---|
| Common core | 41 | |
| S9 — Building the shop UI | 13 | Services, list page, filter dialog, sorting, pagination, search |
| S11 — Errors & loading | 12 | Interceptors, toasts, loading bar, 404 and error pages |
| S13 — Cart & Angular Signals | 17 | |
| S18 — lectures 207–208 | 2 | SignalR on the client |
| S22 — lecture 247 | 1 | Lazy loading |

**S13 is nominally about a shopping cart.** What you take from it is Angular Signals and client-side state. Watch it for the state pattern.

---

## D — 95 lectures

| Section | Lectures | |
|---|---|---|
| Common core | 41 | |
| S9 — Building the shop UI | 13 | |
| S11 — Errors & loading | 12 | |
| S15 — Identity UI | 18 | Forms, validation, reusable inputs, guards |
| S20 — Coupon challenge | 1 | A challenge brief, not a walkthrough — you implement it |
| S21 — lectures 232–241 | 10 | Directives, admin components, route guard |

---

## E — 45 lectures, plus the work no lecture covers

| Section | Lectures | |
|---|---|---|
| Common core | 41 | |
| S19 — lecture 213 | 1 | Production Angular build |
| S19 — lecture 214 | 1 | Serving the .NET app, prod config |
| S19 — lecture 220 | 1 | Continuous integration |
| S19 — lecture 223 | 1 | Building both parts in a pipeline |

The rest of S19 is Azure portal clicking. Skip it.

You build these without the course:

- `Dockerfile` for the API; `Dockerfile` for the Angular build + nginx
- `docker-compose.yml` — api, client, SQL Server, Redis, migration job and nginx — running with **one command**
- **HTTPS** — nginx reverse proxy, self-signed cert, serving the Angular build and proxying `/api`
- `.env` in `.gitignore`, `.env.example` committed
- One GitHub Actions workflow that builds the backend and frontend on pull requests and changes merged into `main`

Fewest lectures, most unassisted work.

---

## Two sections that look optional and are not

**S17 — Orders / Unit of Work (A and B).** The course runs S16 payment → S17 orders → S18 webhook confirms the order. Without S17 the webhook has nothing to confirm. It earns 0 points itself, but the Stripe module, the graded database schema item, and the mandatory "no race conditions" requirement all stand on it.

Before you watch: the order item stores a **snapshot** of the product — name, picture, and the price at time of purchase — not a foreign key to the live product. In a marketplace where sellers edit their own listings, that is what stops last month's orders from changing. Good answer for the "technical decisions" question.

**S20 — Coupon challenge (D).** One lecture, claimed as a module worth 1 point. What separates it from a trivial discount field is in [TRANSCENDENCE.md](TRANSCENDENCE.md).

## Load

| Person | Lectures | Share of the course |
|---|---|---|
| A | 99 | 39% |
| B | 109 | 43% |
| C | 86 | 34% |
| D | 95 | 37% |
| E | 45 + Docker | 18% |
