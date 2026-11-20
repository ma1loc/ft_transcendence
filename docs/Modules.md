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
- [x] .NET solution structure — API, Core, Infrastructure projects
- [ ] All entity models and EF entity configurations *(so far: Product, Image, Address, DeliveryMethod, ApiKey, Notification, cart; no Order, Coupon yet)*
- [x] DbContext
- [x] SQL Server setup — EF Core SQL Server provider, secret-based connection string, migrations
- [x] Every migration in the project
- [x] Seed data
- [x] Generic repository
- [x] Specification pattern classes
- [x] Pagination, sorting, filtering and search specs
- [x] Base API controller
- [x] Product and listing CRUD endpoints
- [x] ⚑ Seller ownership on products
- [x] Redis connection and cache service
- [ ] Response caching attribute and cache invalidation *(invalidation done, no attribute)*
- [ ] Order aggregate and Unit of Work *(not started: no Order entity, no Unit of Work)*
- [x] ⚑ API key authentication handler
- [x] ⚑ Rate limiting configuration
- [x] ⚑ Swagger / OpenAPI documentation
- [ ] ⚑ Export and import endpoints with validation
- [ ] ⚑ EF Core SaveChanges interceptor raising notification events
- [ ] ⚑ Database schema diagram for the README
- [ ] ⚑ API contract document *(with B)*

---

## B — backend features

*11 of 29 items ⚑*

**Modules — 6 pts**
- Standard user management — Major, 2
- Advanced permissions — roles, user CRUD — Major, 2
- Stripe payments — Module of choice, Major, 2

**Also builds**
- [x] ASP.NET Identity setup
- [x] Register, login and logout endpoints
- [x] Password hashing and salting configuration
- [x] Token / cookie authentication
- [x] User profile endpoints — get and update
- [x] ⚑ Avatar endpoint *(`PUT` / `DELETE account/avatar`)*
- [x] Roles — admin, seller, buyer *(Admin and User; every user can sell)*
- [x] Role management endpoints *(`PUT admin/users/{id}/role`)*
- [x] Admin controller
- [x] ⚑ Admin user CRUD endpoints *(list, role, delete; delete gives 500 for a user with an avatar, soft delete planned)*
- [ ] Authorization policies on every endpoint
- [x] SignalR hub *(`/api/hubs/realtime`; no product or stock events yet)*
- [ ] Order controller and order queries
- [ ] PaymentIntent creation
- [ ] ⚑ Idempotency keys on PaymentIntent creation
- [ ] Stripe webhook endpoint with signature verification
- [ ] ⚑ Webhook event deduplication
- [ ] ⚑ Order state machine tolerant of webhook-before-redirect
- [ ] ⚑ Per-seller order split
- [ ] ⚑ Reconciliation job for missed webhooks
- [ ] Refund endpoint
- [ ] Server-side validation on every endpoint he owns

---

## C — frontend core

*10 of 26 items ⚑*

**Modules — 4 pts**
- Real-time features (SignalR) — Major, 2
- Advanced search — filters, sorting, pagination — Minor, 1
- ⚑ Notification system — Minor, 1 *(shared with A, counted once)*
- ⚑ RTL support — Minor, 1

**Also builds**
- [x] Angular application structure and folder layout
- [x] Routing, including lazy-loaded routes
- [ ] Auth HTTP interceptor *(not needed: the cookie goes with every same-origin request, so no interceptor was built)*
- [x] Error HTTP interceptor
- [x] Loading HTTP interceptor and progress bar
- [x] Toast / snackbar service
- [x] 404 and server error pages
- [ ] API base service
- [ ] Signals-based state stores — cart, user, notifications *(cart and user done; no notifications store)*
- [x] Product list page
- [x] Product detail page
- [x] Filter dialog, sort control, pagination, search box
- [ ] SignalR client service
- [ ] ⚑ Reconnection and disconnect handling
- [ ] ⚑ Online presence indicator
- [ ] ⚑ Live stock and price updates on the product page
- [ ] ⚑ Notification bell and notification centre
- [x] ⚑ RTL layout mirroring and direction switching
- [x] ⚑ Responsive layouts and mobile breakpoints
- [x] ⚑ Custom Tailwind theme — colour palette and typography
- [x] Shared components — button, input, card, empty state *(button, input and empty state done; card is a CSS class)*
- [ ] ⚑ Console error and warning cleanup

---

## D — Product Owner · frontend features

*18 of 25 items ⚑*

**Modules — 5 pts**
- ⚑ User interaction — chat, profiles, friends — Major, 2
- ⚑ OAuth 2.0 — Minor, 1
- ⚑ 3 languages (EN / FR / AR) — Minor, 1
- ⚑ Coupons and promotions — Module of choice, Minor, 1

**Also builds**
- [x] Login and register forms with validation
- [x] Reusable form input components
- [x] Auth guard, role guard, empty-cart guard *(auth and guest guards done; no role or empty-cart guard)*
- [ ] ⚑ Profile page and edit-profile form *(page exists, does not save yet)*
- [ ] ⚑ Avatar upload UI
- [x] ⚑ OAuth login buttons and callback handling *(`account/auth-callback`; check Google login end to end)*
- [x] ⚑ Transloco setup and EN / FR / AR translation files
- [x] ⚑ Language switcher
- [ ] Admin orders table with row actions
- [ ] ⚑ Admin users table
- [x] Confirmation dialogs
- [ ] Role-based display directive
- [x] ⚑ Add product *(done by C: `/products/new`, photos 1–5)*
- [x] ⚑ Edit product *(done by C: `/products/:id/edit`, photos)*
- [x] ⚑ Delete product *(done by C)*
- [x] ⚑ Seller profile page *(done by C: own page with "New product", header link)*
- [x] Checkout stepper UI *(with B; 4 steps; address saved with `account/address`; no orders API yet)*
- [ ] ⚑ Coupon entity, rules and redemption ledger
- [ ] ⚑ Coupon CRUD UI for admin and sellers
- [ ] ⚑ Coupon apply and remove in the cart
- [x] ⚑ Privacy Policy page
- [x] ⚑ Terms of Service page

---

## E — Project Manager · DevOps

*21 of 25 items ⚑*

**Modules — 3 pts**
- ⚑ File upload and management — Minor, 1
- ⚑ 2FA — Minor, 1
- ⚑ Health checks, status page, backups and DR — Minor, 1

**Also builds**
- [x] ⚑ `Dockerfile` for the API
- [x] ⚑ `Dockerfile` for the Angular build served by nginx
- [x] ⚑ `docker-compose.yml` — api, client, SQL Server, Redis, migration job and nginx
- [x] ⚑ nginx configuration and reverse proxy
- [x] ⚑ HTTPS with a self-signed certificate
- [x] ⚑ `.env`, `.env.example`, `.gitignore` entries *(⚠ the real Google client secret is in `.env.example` on `main` since #95: revoke it and empty the values)*
- [x] ⚑ One GitHub Actions workflow that verifies the backend and frontend build without errors
- [x] ⚑ File upload endpoints with type and size validation *(product images and avatar)*
- [x] ⚑ File storage with access control *(volume `image-uploads`; only the owner changes or deletes; files are public to read)*
- [x] ⚑ TOTP 2FA — setup, QR code, verification *(through Identity `manage/2fa` + `login`; recovery codes left out, team choice; logout forgets the 2FA browser cookie)*
- [x] ⚑ Health check endpoints *(`/health`: SQL Server + Redis)*
- [ ] ⚑ Status page
- [x] ⚑ Database backup script scheduled in compose
- [x] ⚑ Documented restore and disaster recovery procedure
- [x] ⚑ README
- [x] ⚑ Work tracking with GitHub Issues

Production build and CI concepts come from S19 lectures 213, 214, 220 and 223. Nothing else in E's list has a lecture.

---

## Everyone

- Commits under their own name, in meaningful messages, throughout the project
- Their own section of the README — features built, modules owned, challenges faced
- Ability to explain the frontend, the backend and the database at defense
- Ability to explain one part of the project they did not write
