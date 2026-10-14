# What each person builds

Modules earn points. Everything else earns none but fails the project if missing.

**⚑ = not in the course.** No lecture covers it — you design and build it yourself.

**Team-wide: Frameworks (Angular + ASP.NET Core) — Major, 2 pts.** Counted once, not per person.

Total claimed: **25 pts**. 14 to pass, 19 is the bonus ceiling.

Across the whole project, 72 of 133 items are ⚑ — the course covers about 46% of what you ship.

---

## A — Tech Lead · backend core · database

*12 of 28 items ⚑*

**Modules — 5 pts**
- ⚑ Public API — API key, rate limiting, Swagger docs, 5+ endpoints — Major, 2
- ORM (EF Core) — Minor, 1
- ⚑ Notification system — all create / update / delete — Minor, 1 *(shared with C, counted once)*
- ⚑ Data export / import — JSON, CSV, XML — Minor, 1

**Also builds**
- .NET solution structure — API, Core, Infrastructure projects
- All entity models and EF entity configurations
- DbContext
- SQL Server setup — EF Core SQL Server provider, secret-based connection string, migrations
- Every migration in the project
- Seed data
- Generic repository
- Specification pattern classes
- Pagination, sorting, filtering and search specs
- Base API controller
- Product and listing CRUD endpoints
- ⚑ Seller ownership on products
- Redis connection and cache service
- Response caching attribute and cache invalidation
- Order aggregate and Unit of Work
- ⚑ API key authentication handler
- ⚑ Rate limiting configuration
- ⚑ Swagger / OpenAPI documentation
- ⚑ Export and import endpoints with validation
- ⚑ EF Core SaveChanges interceptor raising notification events
- ⚑ Database schema diagram for the README
- ⚑ `docs/course-deltas.md`
- ⚑ API contract document *(with B)*
- Code review on every PR

---

## B — backend features

*11 of 29 items ⚑*

**Modules — 6 pts**
- Standard user management — Major, 2
- Advanced permissions — roles, user CRUD — Major, 2
- Stripe payments — Module of choice, Major, 2

**Also builds**
- ASP.NET Identity setup
- Register, login and logout endpoints
- Password hashing and salting configuration
- Token / cookie authentication
- User profile endpoints — get and update
- ⚑ Avatar endpoint
- ⚑ Friends endpoints — add, remove, list
- ⚑ Online status and presence tracking
- Roles — admin, seller, buyer
- Role management endpoints
- Admin controller
- ⚑ Admin user CRUD endpoints
- Authorization policies on every endpoint
- SignalR hub
- ⚑ Chat groups and message routing on the hub
- ⚑ Chat message persistence and endpoints
- Order controller and order queries
- PaymentIntent creation
- ⚑ Idempotency keys on PaymentIntent creation
- Stripe webhook endpoint with signature verification
- ⚑ Webhook event deduplication
- ⚑ Order state machine tolerant of webhook-before-redirect
- ⚑ Per-seller order split
- ⚑ Reconciliation job for missed webhooks
- Refund endpoint
- Server-side validation on every endpoint he owns

---

## C — frontend core

*10 of 26 items ⚑*

**Modules — 4 pts**
- Real-time features (SignalR) — Major, 2
- Advanced search — filters, sorting, pagination — Minor, 1
- ⚑ Notification system — Minor, 1 *(shared with A, counted once)*
- ⚑ RTL support — Minor, 1

**Also builds**
- Angular application structure and folder layout
- Routing, including lazy-loaded routes
- Auth HTTP interceptor
- Error HTTP interceptor
- Loading HTTP interceptor and progress bar
- Toast / snackbar service
- 404 and server error pages
- API base service
- Signals-based state stores — cart, user, notifications
- Product list page
- Product detail page
- Filter dialog, sort control, pagination, search box
- SignalR client service
- ⚑ Reconnection and disconnect handling
- ⚑ Online presence indicator
- ⚑ Live stock and price updates on the product page
- ⚑ Notification bell and notification centre
- ⚑ RTL layout mirroring and direction switching
- ⚑ Responsive layouts and mobile breakpoints
- ⚑ Custom Tailwind theme — colour palette and typography
- Shared components — button, input, card, empty state
- ⚑ Console error and warning cleanup

---

## D — Product Owner · frontend features

*18 of 25 items ⚑*

**Modules — 5 pts**
- ⚑ User interaction — chat, profiles, friends — Major, 2
- ⚑ OAuth 2.0 — Minor, 1
- ⚑ 3 languages (EN / FR / AR) — Minor, 1
- ⚑ Coupons and promotions — Module of choice, Minor, 1

**Also builds**
- Login and register forms with validation
- Reusable form input components
- Auth guard, role guard, empty-cart guard
- ⚑ Profile page and edit-profile form
- ⚑ Avatar upload UI
- ⚑ Friends list UI with add and remove
- ⚑ Chat UI — conversation list, message thread, send box
- ⚑ OAuth login buttons and callback handling
- ⚑ Transloco setup and EN / FR / AR translation files
- ⚑ Language switcher
- Admin orders table with row actions
- ⚑ Admin users table
- Confirmation dialogs
- Role-based display directive
- ⚑ Seller listing form — create and edit a product
- Checkout stepper UI *(with B)*
- ⚑ Coupon entity, rules and redemption ledger
- ⚑ Coupon CRUD UI for admin and sellers
- ⚑ Coupon apply and remove in the cart
- ⚑ Privacy Policy page
- ⚑ Terms of Service page

---

## E — Project Manager · DevOps

*21 of 25 items ⚑*

**Modules — 3 pts**
- ⚑ File upload and management — Minor, 1
- ⚑ 2FA — Minor, 1
- ⚑ Health checks, status page, backups and DR — Minor, 1

**Also builds**
- ⚑ `Dockerfile` for the API
- ⚑ `Dockerfile` for the Angular build served by nginx
- ⚑ `docker-compose.yml` — api, client, SQL Server, Redis, migration job and nginx
- ⚑ nginx configuration and reverse proxy
- ⚑ HTTPS with a self-signed certificate
- ⚑ `.env`, `.env.example`, `.gitignore` entries
- ⚑ One GitHub Actions workflow that verifies the backend and frontend build without errors
- ⚑ File upload endpoints with type and size validation
- ⚑ File storage with access control
- ⚑ Upload UI component with progress indicator
- ⚑ File preview and delete
- ⚑ TOTP 2FA — setup, QR code, verification, recovery codes
- ⚑ Health check endpoints
- ⚑ Status page
- ⚑ Database backup script scheduled in compose
- ⚑ Documented restore and disaster recovery procedure
- ⚑ README
- ⚑ Work tracking with GitHub Issues

Production build and CI concepts come from S19 lectures 213, 214, 220 and 223. Nothing else in E's list has a lecture.

---

## Everyone

- Commits under their own name, in meaningful messages, throughout the project
- Their own section of the README — features built, modules owned, challenges faced
- Ability to explain the frontend, the backend and the database at defense
- Ability to explain one part of the project they did not write
