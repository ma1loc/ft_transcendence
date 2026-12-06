*This project has been created as part of the 42 curriculum by ijoubair, mbousset, aazzaoui, yanflous, imeslaki.*

# SouqCraft — ft_transcendence

## Description

**SouqCraft** is a marketplace where registered users can both buy and sell
products. Its goal is to deliver a complete web application: discovering products,
managing a shop, placing an order with several sellers, and tracking payment and
fulfillment through one interface.

### Key Features

- Product search and filtering
- Seller-owned listings and photos
- User profiles and shop follows
- Persistent cart
- Stripe test payments
- Buyer orders and seller sales
- Administration
- Notifications
- Live stock and presence updates
- Google sign-in
- Authenticator-based two-factor authentication
- Multilingual interface (English, French, and Arabic) with right-to-left layout

### Architecture Overview

- Angular frontend
- Single layered ASP.NET Core backend (`API`, `Core`, and `Infrastructure` projects)
- SQL Server for relational data
- Redis for carts and caching
- Docker Compose deployment behind an HTTPS Nginx gateway

Quick links: [Instructions](#instructions), [Team](#team-information),
[Stack](#technical-stack), [Database](#database-schema),
[Features](#features-list), [Modules](#modules),
[Contributions](#individual-contributions), [Resources](#resources).

## Team Information

Roles and responsibilities follow the [team plan](docs/TEAM_PLAN.md).
Ownership below identifies the main contributors; shared files also contain
integration and review work by other team members.

### **ijoubair** — Imane Joubair (A) — Tech Lead, Backend Developer

- Order, follow, API-key, and notification data models and migrations
- Transactional order persistence
- Product ownership checks and Redis catalog caching
- Shop follow endpoints
- API key management and initial read-only public API
- Bulk catalog import and export (CSV/JSON ZIP)
- Notification system and event triggers

### **mbousset** — Mohamed Boussetta (B) — Backend Developer

- Initial backend setup, core product/user/cart models, database context, and repository/specification pattern
- User authentication, Google OAuth backend, and two-factor authentication backend
- Admin account seeding and admin user/order APIs
- Multi-seller order processing and seller fulfillment
- Stripe payments, refunds, webhooks, and reconciliation
- Real-time SignalR hub and online presence tracking
- Batch cart product queries and paginated follows endpoints

### **aazzaoui** — Alae Azzaoui (C) — Frontend Core Developer

- Angular architecture, routing, and state management
- Reusable UI design system (17 components and 2 directives)
- Marketplace screens (home, shop, product, seller profile, following)
- Utility pages (notifications, `/status`, About)
- Real-time client updates, responsive layout, and RTL layout mirroring
- Redis shopping cart (backend and frontend) and checkout fixes
- Order, payment, and sale notification triggers
- Public API write/import/export endpoints and input length limits

### **yanflous** — Youness Anflous (D) — Product Owner, Frontend Developer

- Authentication flows, Google sign-in, and two-factor authentication UI
- User profile, avatar upload, and account settings
- Buyer orders, Pay Again, and seller sales screens
- Admin users and orders screens
- Stripe checkout form and delivery method selection
- Reusable UI pieces (5 components and 2 directives)
- English, French, and Arabic translations and LTR/RTL direction switching
- Privacy Policy and Terms of Service pages

### **imeslaki** — Ilyas Meslakiam (E) — Project Manager, DevOps & Feature Developer

- Docker Compose setup and HTTPS Nginx gateway
- Cookie/key encryption and GitHub Actions CI
- Infisical secret management
- Product and avatar image upload storage
- API rate limiting and OpenAPI/Swagger documentation
- Health checks, automated SQL and image backups, and disaster recovery
- Project and service documentation

## Project Management

### Workflow & Task Distribution

- **Course foundation:** We started by building the core e-commerce base from a Udemy course, divided across the five team tracks.
- **Feature development:** Once the course base was complete, all marketplace features, fixes, and integrations were planned and tracked through **GitHub Issues**.
- **Branching & CI:** Work is developed on feature branches and merged into `main` via pull requests. GitHub Actions validates backend/frontend builds, Docker image builds, Compose configuration, and secret-provisioning checks.

### Communication & Coordination

- **GitHub Issues & pull requests:** Track tasks, bugs, code reviews, and technical decisions.
- **Discord:** Main channel for daily team communication, with automated pull request and review notifications from GitHub Actions.

## Technical Stack

Versions here describe repository declarations, rather than the latest available
releases. Exact frontend dependency resolutions are in
[package-lock.json](client/package-lock.json); backend versions are in the
[API](backend/API/API.csproj) and
[Infrastructure](backend/Infrastructure/Infrastructure.csproj) project files.

| Layer | Technologies / configured versions | Reason for the choice |
| --- | --- | --- |
| Frontend | Angular `^22.1.0`, Angular CLI/build `^22.1.8`, TypeScript `~6.0.2`, RxJS `~7.8.0` | Typed components, lazy routing, reactive forms, signals, and shared state across marketplace screens. |
| Styling and localization | Tailwind CSS `^4.3.3`, Transloco `^8.4.0`, local SVG icons and shared components | A consistent custom interface with responsive layouts and language/direction switching. |
| Backend | C#, ASP.NET Core / .NET `10.0` | Controllers, dependency injection, Identity, validation, and background work in a single deployable backend. |
| Database and ORM | SQL Server image `2025-latest`; EF Core SQL Server/Identity packages `10.0.11` | Relational constraints and transactions suit inventory, orders, and users; EF migrations keep the schema versioned alongside C# models. |
| Cache and carts | Redis `8-alpine`; StackExchange.Redis `2.8.31` | Shared cache and signed-in carts, including revision-based cart updates. SQL Server remains the source for current prices and stock. |
| Authentication | ASP.NET Core Identity, Google OAuth, TOTP via Identity; `qrcode` `^1.5.4` | Password/account and role management, external sign-in, and authenticator setup without separate authentication infrastructure. |
| Real-time | ASP.NET Core SignalR; browser client `^11.0.0` | Server push for product, stock, order, cart, presence, and notification changes, with reconnect handling. |
| Payments and exchange | Stripe.net `53.1.0`, Stripe.js `^10.3.0`, CsvHelper `30.0.1` | Stripe Elements handles payment entry; the backend owns order/payment rules. CSV/JSON ZIP packages support catalog portability. |
| Deployment | Docker Compose, Nginx `1.29-alpine`, Node `22-alpine` builder, .NET `10.0` build/runtime images | Repeatable builds, gateway TLS termination, internal service networking, and startup dependency ordering. |
| Secrets and automation | Infisical CLI `0.45.14`, Stripe CLI `v1.55.17`, Bash/Make, GitHub Actions, cron | File-mounted secrets, local test webhooks, repeatable operator commands, build checks, and scheduled backups. |

Several container tags float to new patches. They are not immutable version
pins. Host Node and .NET are optional when using the container workflow.

### Application architecture

```mermaid
flowchart LR
    Browser -->|HTTPS| Nginx
    Nginx --> Angular[Angular static assets]
    Nginx -->|API / health / SignalR| API[ASP.NET Core API]
    API --> SQL[SQL Server]
    API --> Redis[Redis carts and cache]
    API --> Images[Uploaded image volume]
    API --> Stripe[Stripe sandbox]
    Infisical --> Fetch[Secret fetch jobs]
    Fetch -->|Read-only runtime files| API
    Backup[Scheduled backup service] --> SQL
    Backup --> Archive[External SQL backup volume]
    Backup --> Marker[Backup completion marker]
    API -->|Read-only| Marker
```

The project dependency direction is `API → Infrastructure → Core`, with API
also referencing Core. Core contains domain entities and interfaces;
Infrastructure implements persistence and integrations; API handles HTTP,
authentication, real-time delivery, and application wiring.

## Instructions

### Prerequisites

- Git, Bash, GNU Make, Docker Engine with the Compose plugin (`docker compose`),
  and permission to run Docker commands.
- Host tools `jq`, OpenSSL, and `flock` (util-linux), plus standard Unix tools.
  Install `curl` for the verification examples.
- A machine able to run the configured SQL Server Linux image and enough disk
  and memory for SQL Server, Redis, and image builds. Use an x86-64 Linux/Docker
  environment for the supplied stack; other CPU architectures are not verified here.
- Internet access for image/package downloads and Infisical; an interactive
  browser session for initial Infisical login.
- Read access to the configured Infisical project/environment and the existing
  database/admin passwords, TLS and Data Protection certificate pairs, and
  Google OAuth entries. A fresh clone does **not** provision that remote project.
- A Google OAuth web client configured for this deployment. Stripe sandbox
  credentials and webhook forwarding are needed when payments are enabled.

The Dockerfiles supply Node 22 and .NET 10. The repository does not enforce an
exact host Docker/Compose version; use the Compose plugin with support for
profiles, health-based dependencies, and `config --format json`.

### 1. Clone and prepare configuration

```sh
git clone https://github.com/meslakiam/ft_transcendence.git
cd ft_transcendence
make env
```

`make env` copies `.env.development.example` to the ignored `.env` only when it
is missing. Review `.env` before starting:

| Setting | Development configuration |
| --- | --- |
| `API_ENVIRONMENT` | `Development`; enables development API documentation. |
| `HTTP_PORT` / `HTTPS_PORT` | `8081` / `8443`; these host ports must be available. |
| `API_PORT` | Keep `8080` with the supplied proxy/health configuration. |
| `INFISICAL_PROJECT_ID`, `INFISICAL_DOMAIN`, `INFISICAL_ENVIRONMENT` | Existing team project on US Cloud, environment `dev`; replace identifiers for your own project. |
| `INFISICAL_*_PATH` | Folder paths for passwords, TLS, Data Protection, Google, and Stripe settings. |
| `ADMIN_EMAIL` | Initial owner email; template uses `owner@example.com`. |
| `STRIPE_ENABLED` | Template is `true`. Set `false` before starting if sandbox credentials are unavailable; payment operations will be unavailable. |
| `PROXY_SUBNET`, `NGINX_PROXY_IP`, `API_PROXY_IP` | Defaults must not conflict with another Docker network. Keep the two addresses inside the configured subnet. |
| `DB_*`, `BACKUP_*` | Database identity, password-file path, daily schedule, retention, and freshness threshold. Password values belong in Infisical. |

Both `.env.development.example` and `.env.production.example` are committed.
`make dev` and `make prod` overwrite `.env` from their respective template and
start the stack; use them only when deliberately selecting a new configuration.
They share the stack's volumes. The production template alone does not provision
a public domain, trusted certificate, remote secrets, or a hosted deployment.

### 2. Prepare remote secrets

An authorized maintainer must already have created the following entries in the
configured Infisical environment. Never paste secret values into Git or `.env`.

| Default Infisical folder | Required entries |
| --- | --- |
| `/passwords` | `DB_SA_PASSWORD`, `ADMIN_PASSWORD` |
| `/TLS-certificate` | `dev.crt`, `dev.key` |
| `/dataprotection-certificate` | `certificate.pem`, `private.pem` |
| `/google-auth` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FRONTEND_AUTH_CALLBACK_URL` |
| `/stripe` (payments enabled) | `Stripe__SecretKey`, `Stripe__WebhookSecret`, `Stripe__PublishableKey` from the same Stripe sandbox |

The development frontend callback is
`https://localhost:8443/account/auth-callback`. Google redirects first to the
backend callback: register `https://localhost:8443/signin-google` in the Google
OAuth client. Update both URLs when using another host/port.
The stored TLS certificate must cover the hostname you use.
See the [secret provisioning guide](docs/INFISICAL_INFRASTRUCTURE_SECRETS.md)
and [Stripe setup](docs/services/STRIPE_TEST_SETUP.md).

### 3. Build and start

```sh
make up
make ps
```

`make up` checks the saved Infisical session and prompts for browser sign-in
when necessary, fetches infrastructure secrets, then builds and starts Compose.
No host Infisical installation is needed. The API waits for successful secret
jobs, migrations, and healthy SQL Server/Redis; Nginx also waits for the built
Angular assets. `client`, `ef-update`, `google-secrets`, and `stripe-secrets` are
one-shot jobs: `Exited (0)` is normal.

For local Stripe events, authorize the CLI against the same sandbox and store
its signing secret in Infisical before the final start:

```sh
make stripe-login
make stripe-webhook-secret
# Save the printed signing secret in Infisical /stripe as Stripe__WebhookSecret.
make up
```

Development startup attempts to enable the local listener when Stripe is enabled.
If CLI authorization fails it can start the app without the listener; payment
confirmation still needs working webhook delivery. Follow the
[Stripe checklist](docs/services/STRIPE_TEST_SETUP.md) before demonstrating payments.

### 4. Open and verify

Open **https://localhost:8443**. With the supplied development certificate, a
browser trust prompt can appear; verify/trust the expected local certificate.
The following commands explicitly trust its certificate file:

```sh
curl --fail --cacert secrets/certs/dev.crt https://localhost:8443/health
curl --cacert secrets/certs/dev.crt https://localhost:8443/health/status
curl --fail --cacert secrets/certs/dev.crt \
  'https://localhost:8443/api/products?pageSize=1'
```

`/health` checks SQL Server and Redis. `/health/status` adds backup freshness and
can return `503` until the first successful backup; run `make backup` to create
one. A successful health request does not establish that payment or OAuth works.

Register a user at `/account/register`, then sign in. Any user can create listings
at `/products/new`. Browse `/shop`, follow sellers, add items to `/cart`, and use
`/checkout` when Stripe is configured. Account settings contain profile/avatar,
security/2FA, preferences, and API keys. Buyer orders and seller sales are at
`/account/my-orders` and `/account/sales`.

For administration, sign in with `ADMIN_EMAIL` and the password provisioned as
`ADMIN_PASSWORD`, then open `/admin/users` or `/admin/orders`. Startup creates an
owner only when there is no active Admin; changing the configured credentials
does not reset an existing account. Keep SQL Server and Redis internal; only
Nginx publishes web ports.

In Development, browse `/swagger` and `/openapi/SouqCraft.json` for API docs.
To test integration access, create an API key in account settings and send it
as `X-API-Key` to `/api/integrations/products`. Ordinary API requests use the
configured per-IP limiter (currently 100 requests per 60 seconds in
`appsettings.json`); webhook and hub traffic have separate policies.

### 5. Stop, rebuild, and troubleshoot

```sh
make down                         # Stop containers, retain volumes.
make up                           # Rebuild and start again.
docker compose logs --tail=100 api nginx ef-update
```

Inspect `google-secrets` or `stripe-secrets` logs when a fetch job blocks startup.
Check Infisical access, folder names, and certificate pairs. `make infisical-login`
renews the saved session. After remote credential changes, run `make up`, then
`docker compose restart api` if the API was already running: it reads settings
at process startup. Check port/network conflicts in `.env` if the gateway fails.

`make fclean` and `make re` delete application data volumes, including uploads.
`make prune` affects the entire Docker daemon, including other projects. Use
`make down` for normal shutdown. See [operator commands](#make-commands) and
[feature testing](docs/FEATURE_TESTING.md) for detailed diagnostics.

### Optional host builds

For code compilation outside Docker, install .NET SDK 10.0 and Node.js 22 with
npm (the package manifest declares `npm@10.9.8`). Then run:

```sh
dotnet build backend/Ecommerce.slnx --configuration Release
cd client
npm ci
npm run build -- --configuration production
```

These commands compile the code; they do not start SQL Server or provision
secrets. Prefer `make up` for the complete application. CI runs both application
builds and deployment image/configuration checks; it does not prove a live
payment, OAuth, browser compatibility, or disaster restore scenario has passed.

## Database Schema

SQL Server stores application entities and ASP.NET Identity records. The source
of truth is [StoreContext](backend/Infrastructure/Data/StoreContext.cs),
[entity configurations](backend/Infrastructure/Config/), and the EF migrations in
[Infrastructure/Migrations](backend/Infrastructure/Migrations/) and
[Infrastructure/Data/Migrations](backend/Infrastructure/Data/Migrations/).

```mermaid
erDiagram
    AspNetUsers }o--o| Addresses : saves
    AspNetUsers }o--o| Images : avatar
    AspNetUsers o|--o{ Products : owns
    Products o|--o{ Images : has
    AspNetUsers o|--o{ Images : uploads
    AspNetUsers ||--o{ Apikeys : owns
    AspNetUsers ||--o{ Notifications : receives
    AspNetUsers ||--o{ Orders : buys
    DeliveryMethods o|--o{ Orders : delivers
    Orders ||--o{ SellerOrders : splits_into
    AspNetUsers ||--o{ SellerOrders : sells
    SellerOrders ||--o{ OrderItems : contains
    Products o|--o{ OrderItems : references
    AspNetUsers ||--o{ ShopFollows : follower
    AspNetUsers ||--o{ ShopFollows : seller
    AspNetUsers ||--o{ AspNetUserRoles : has
    AspNetRoles ||--o{ AspNetUserRoles : grants
```

The optional product owner supports legacy/seed listings. `Images.ProductId` is
nullable because avatars and unattached uploads also use the image table.
Stripe event receipts are independent of the relational links shown above.

| Table / storage | Key fields and SQL types | Relationships / purpose |
| --- | --- | --- |
| `AspNetUsers` | `Id nvarchar(450)` PK; email/username strings; password hash; `IsDeleted bit`; `AvatarImageId int?`; `AddressId int?` | Identity account extended with names, saved address and avatar. Soft deletion retains historical orders. |
| `AspNetRoles`, `AspNetUserRoles` | Role `Id nvarchar(450)` PK; join PK `(UserId, RoleId)` | Many-to-many user roles. Application roles are `Admin` and `User`; any User may sell. |
| Other Identity tables | `AspNetUserClaims` / `AspNetRoleClaims`: `Id int`; `AspNetUserLogins`: provider/key strings; `AspNetUserTokens`: user/provider/name strings | Claims, external logins, and account tokens associated with Identity users/roles. |
| `Addresses` | `Id int` PK; `FullName nvarchar(200)`; address lines, city, state, postal code and country strings | Saved user address. Checkout copies the shipping address into order-owned columns so later profile edits do not rewrite history. |
| `Products` | `Id int` PK; `OwnerId nvarchar(450)?` FK; `Name nvarchar(100)`; `Description nvarchar(500)`; `Price decimal(18,2)`; `QuantityInStock int`; brand/type strings | Seller-owned listing with multiple images. Price and stock have nonnegative constraints. |
| `Images` | `Id int` PK; `ProductId int?` FK; `UploadedByUserId nvarchar(450)?` FK; `StorageKey nvarchar(64)?`; `Size bigint`; `SortOrder int`; URL/content type strings | Metadata for product photos and avatars; bytes live in the upload volume. Non-null storage keys are unique. |
| `Apikeys` | `Id int` PK; `UserId nvarchar(450)` FK; unique `KeyHash` string; `IsActive bit`; `CreatedAt` / `LastUsedAt datetime2` | User-owned hashed API credentials, display prefix/suffix, and usage metadata. Raw keys are returned only at creation. |
| `DeliveryMethods` | `Id int` PK; name/time/description strings; `Price decimal(18,2)` | Optional delivery choice on orders; delivery price cannot be negative. |
| `Orders` | `Id int` PK; `BuyerId nvarchar(450)` FK; `CheckoutId uniqueidentifier`; `OrderDate datetime2`; `Status int`; `Currency nvarchar(3)`; totals `decimal(18,2)`; `PaymentIntentId nvarchar(255)?` | Parent buyer order; owned `ShippingAddress_*` columns; payment/refund attempt markers `datetime2?`. Unique buyer/checkout and non-null PaymentIntent indexes prevent duplicates. |
| `SellerOrders` | `Id int` PK; `OrderId int` FK; `SellerId nvarchar(450)` FK; `Subtotal decimal(18,2)`; `FulfillmentStatus int`; shipped/delivered/refund timestamps `datetime2?` | One seller subdivision per order; unique `(OrderId, SellerId)`. |
| `OrderItems` | `Id int` PK; `SellerOrderId int` FK; `ProductId int?` FK; product-name/image snapshots; `UnitPrice decimal(18,2)`; `Quantity int` | Historical line items survive product deletion through a nullable product reference; quantity must be positive. |
| `StripeProcessedEvents` | `Id nvarchar(255)` PK; `ProcessedAtUtc datetime2` | Durable Stripe event receipts for webhook deduplication. |
| `Notifications` | `Id int` PK; `UserId nvarchar(450)` FK; `Type nvarchar(50)`; `IsRead bit`; `CreatedAt datetime2`; `ReferenceId int?`; reference-name string | Persisted per-user events. Reference ID/name are application context rather than a polymorphic database FK. |
| `ShopFollows` | `Id int` PK; `FollowerId` / `SellerId nvarchar(450)` FKs; `CreatedAt datetime2` | Directed user-to-seller follows; unique `(FollowerId, SellerId)`. |
| Redis (outside SQL) | `cart:user:{userId}` with cart items, delivery choice and revision; cache keys | Signed-in carts and cached reads. Carts are not SQL tables or part of a SQL backup. |

Deleting an order cascades to its seller orders and items. Buyer/seller references
restrict hard deletion; deleting a product sets historical item references to
null and cascades its image metadata. Monetary values use decimal precision;
application timestamps use UTC. Uploaded files, Data Protection keys, and Redis
require storage/recovery planning beyond SQL records.

## Features List

The following functionality is present in the code. This is an implementation
inventory, not a claim that every end-to-end scenario has been tested. Member
attribution combines the team plan with integration work visible in Git history.

| Feature | Functionality | Main contributors |
| --- | --- | --- |
| Catalog and discovery | Product list/detail; text search; brand/type filters; sorting; pagination and URL state. | ijoubair, aazzaoui; imeslaki on backend integration |
| Seller-owned products | Create/edit/delete own listings, seller pages, stock management, and up to five product photos. | ijoubair, aazzaoui, imeslaki |
| Accounts and profiles | Registration, login/logout, Identity password handling, profile/address updates, avatar upload/removal, and soft-deleted-account session handling. | mbousset, yanflous; ijoubair, imeslaki on integration |
| Authentication options | Google OAuth callback flow and authenticator TOTP setup/QR/login verification. | yanflous, mbousset, imeslaki |
| Shop follows and presence | Follow/unfollow sellers, Following/Followers views, and online indicators. Follows are directed relationships. | ijoubair, yanflous, aazzaoui, mbousset |
| Cart | Signed-in Redis cart, quantity/delivery changes, stock refresh, revision-based updates, and private real-time refresh. | ijoubair, aazzaoui, mbousset |
| Checkout and orders | Address/delivery/review/payment steps; server-derived totals; transactional stock reservation; buyer order history; orders split by seller. | mbousset, ijoubair, yanflous, aazzaoui |
| Seller fulfillment | Seller sales list/detail, shipping/delivery transitions, and eligible cancellation/refund flows. | mbousset, aazzaoui, yanflous |
| Stripe lifecycle | PaymentIntents, pay-again flow, signed/deduplicated webhooks, stable retry keys, refunds, unpaid-order expiration and reconciliation worker. | mbousset; imeslaki on secret/webhook deployment integration |
| Administration | Admin-only user list, role changes, soft deletion, order list/detail and full-refund controls; seeded initial owner. | mbousset, yanflous; imeslaki on bootstrap |
| Live updates | SignalR product/stock/price, seller/profile, order/cart and presence updates with reconnect handling. | mbousset, aazzaoui; ijoubair on event-producing features |
| Notifications | Persistent bell/centre, unread count, read/delete actions, and live delivery for implemented account/catalog/API-key events. Order-event coverage is incomplete. | ijoubair, aazzaoui, yanflous |
| Public integration API | User-managed API keys, hashed storage, `X-API-Key` authentication, four catalog read routes, rate limits, development OpenAPI/Swagger. | ijoubair; imeslaki on gateway, limits and docs integration |
| Import/export | Seller catalog ZIP files containing CSV or JSON and photos; import validation and seller UI actions. XML is not implemented. | ijoubair, aazzaoui |
| Interface and accessibility foundations | Custom shared components, theme preferences, responsive screens, English/French/Arabic translations and RTL direction switching. | aazzaoui, yanflous |
| Legal information | Privacy Policy and Terms of Service pages. | yanflous |
| File storage | Type/size validation, generated filenames, metadata, ownership checks, replacement/deletion, persistent volume and public image reads. | imeslaki; aazzaoui, yanflous on UI |
| Deployment and operations | Container builds, migrations at startup, HTTPS, Infisical secrets, CI/Discord notifications, health endpoints, cron backups, restore and disaster archives. | imeslaki; team integration |

## Modules

The table consolidates the selected modules from the
[project plan](docs/TRANSCENDENCE.md). **Major = 2 points; Minor = 1 point.**
Shared modules are counted once. Earlier planning files mention 25 points;
the 18 selections below add up to **24 points: 6 Major × 2 + 12 Minor × 1**.

“Implemented” describes source availability, not an awarded score. Five points
are held out of the implementation subtotal for the gaps below: public API (2),
notifications (1), browser compatibility (1), and health/status/DR (1).
That leaves **19 candidate points**, still subject to complete demonstrations
and evaluator acceptance. The README requirements supplied with this project do
not independently establish scoring thresholds or bonus rules.

| Selected module | Size / pts | Choice and implementation | Contributors | Evidence / qualification |
| --- | --- | --- | --- | --- |
| Frontend and backend frameworks | Major / 2 | Angular components/routing and ASP.NET Core controllers provide the full application structure. | ijoubair, aazzaoui; whole team | Implemented in `client/` and `backend/`. |
| Real-time features | Major / 2 | SignalR server events and Angular subscriptions keep stock, prices, orders, carts and presence current. | mbousset, aazzaoui | Hub and reconnecting client implemented. |
| Public API | Major / 2 | API-key authentication, catalog reads, rate limiting and development API docs enable external integration. | ijoubair, imeslaki | **Conditional:** integration controller has four GET routes (list, detail, brands, types); the team's planned 5+ endpoint criterion is not established. |
| ORM | Minor / 1 | EF Core models, relationships, migrations, repositories and specifications map the relational domain. | ijoubair; mbousset, imeslaki on shared models | Implemented with SQL Server provider. |
| Advanced search | Minor / 1 | Catalog filtering, search, sort and pagination combine API specifications and frontend controls. | ijoubair, aazzaoui | Implemented. |
| File upload and management | Minor / 1 | Product/avatar image validation, metadata, ownership and persistent storage support seller content. | imeslaki; aazzaoui, yanflous on UI | Implemented; supported formats and limits in upload guides. |
| Custom design system | Minor / 1 | Shared controls, palette, typography and local icons keep marketplace screens consistent. | aazzaoui | Implemented in shared components and styles; demonstrate reusable components. |
| Notification system | Minor / 1 | Stored per-user events, unread count, bell/centre and SignalR delivery expose account/catalog changes. | ijoubair, aazzaoui, yanflous | **Partial:** order notification types exist without complete event producers; do not claim all CRUD/event coverage. |
| Standard user management | Major / 2 | Identity accounts, profiles/avatars, shop follows and online presence provide account/social functionality. | mbousset, yanflous, ijoubair, aazzaoui, imeslaki | Implemented; demonstrate directed follows and confirm they meet the subject's required relationship model. |
| Advanced permissions | Major / 2 | Admin/User roles, API authorization, ownership checks, admin user/role/soft-delete screens and session invalidation. | mbousset, yanflous; team integration | Implemented; no separate Seller role or claim that admins edit every seller's product. |
| OAuth 2.0 | Minor / 1 | Google sign-in integrates the external callback with local Identity accounts. | yanflous, mbousset, imeslaki | Implemented; requires configured Google credentials and end-to-end verification. |
| Two-factor authentication | Minor / 1 | Identity TOTP setup, QR display and second-factor login protect local accounts. | imeslaki, mbousset; frontend integration | Implemented; recovery-code UI is not provided. |
| Three languages | Minor / 1 | Transloco dictionaries and language selection provide English, French and Arabic. | yanflous | Implemented in `client/public/i18n/`. |
| RTL support | Minor / 1 | Direction switching and logical layout utilities support the Arabic interface. | aazzaoui | Implemented; demonstrate menus/forms and responsive RTL. |
| Additional browser support | Minor / 1 | Intended compatibility with Firefox and Safari alongside the primary browser. | aazzaoui, imeslaki | **Unverified:** no recorded complete browser matrix; excluded from subtotal. |
| Data import/export | Minor / 1 | ZIP archives with CSV or JSON plus photos let sellers move their listings. | ijoubair, aazzaoui | Implemented for CSV/JSON; XML absent. Confirm accepted formats against the assigned subject. |
| Health checks, status page, backups and disaster recovery | Minor / 1 | SQL/Redis readiness, JSON backup freshness, cron backups, restore and disaster archives support operations. | imeslaki | **Partial:** backend endpoints/scripts exist; no frontend `/status` route. Archive coverage is limited as documented below. |
| Module of choice: Stripe payment and order lifecycle | Major / 2 | Coordinated payments, per-seller orders, inventory, retries, refunds, deduplication and recovery go beyond a simple checkout. | mbousset; imeslaki on infrastructure integration | Implemented; custom Major claim requires evaluator acceptance and sandbox demonstration. Details below. |

Shop follows are included in user management; there is no separate user
interaction point claim. Chat, coupons, XML exchange, microservices, automated
production deployment, and browser certification are not claimed as delivered.

### Module of choice — Stripe payment and order lifecycle (Major, 2 points)

#### Why we chose this module

SouqCraft is a marketplace where a buyer can purchase products from several
sellers in one checkout. Payments are central to making that experience useful:
buyers need to pay for orders, sellers need confirmed payment before fulfillment,
and administrators need a controlled refund process. We chose Stripe to build
these workflows around an external payment provider while keeping order,
inventory, and seller rules in our own application.

#### Technical challenges it addresses

- **Trusted prices and inventory:** checkout loads product prices and seller
  identities from SQL Server, calculates the order total, creates one seller
  order per seller, and reserves stock in the same database transaction. The
  payment endpoint checks buyer ownership and uses the stored amount and currency.
- **Retries across two systems:** SQL Server and Stripe cannot share a database
  transaction. PaymentIntent creation uses an idempotency key containing the
  persisted checkout GUID; refunds also use stable keys. Persisted attempt
  timestamps block unresolved automatic retries after a conservative 23-hour
  window. Legacy attempts with uncertain payment identity require reconciliation.
- **Asynchronous and repeated events:** the webhook verifies the signature
  against the raw request body, retrieves current payment state from Stripe,
  and checks the checkout, buyer, amount, and currency against the order.
  Event receipts and order changes are saved in a serializable transaction;
  a unique event ID supports deduplication. State-transition rules preserve
  confirmed payment and refund states when delayed events arrive. Browser
  redirects do not mark orders as paid.
- **Refunds and stock consistency:** administrators can request full refunds;
  sellers can cancel and refund their own eligible seller orders. Refund status
  must be confirmed before the corresponding cancellation/refund and stock
  restoration are committed. Retry handling is designed to avoid duplicate
  refunds and repeated stock restoration.
- **Missed events and abandoned orders:** a background worker runs every
  15 minutes, reconciles batches of up to 100 eligible orders from the last
  90 days, and checks unpaid orders older than one hour for expiration. Linked
  intents are checked with Stripe before cancellation; processing or successful
  payments are preserved.

#### How it adds value to the project

The Angular checkout uses Stripe Elements and payment confirmation, with a
separate page for retrying unpaid orders. Buyers can complete purchases, sellers
can fulfill confirmed sales and refund eligible cancellations, and administrators
can manage full refunds. Payment handling connects directly to stock availability,
order history, and fulfillment. Private Stripe credentials are fetched through
Infisical and mounted read-only into the API; Angular receives the publishable
key and the relevant payment's client secret. Seller order splitting is internal
accounting; Stripe Connect onboarding and seller payouts are outside this module.

#### Why it deserves Major module status (2 points)

The custom work spans the Angular payment UI, authenticated API endpoints,
provider gateway, SQL schema and constraints, transactional inventory changes,
payment state machine, webhook processing, and scheduled recovery. Its complexity
comes from coordinating money and stock under retries, concurrency, partial
failure, and delayed events. These application-specific workflows demonstrate
the substantial engineering scope claimed for a Major module.

Implementation evidence:
[checkout and stock reservation](backend/Infrastructure/Services/OrderCheckoutService.cs),
[Stripe gateway](backend/Infrastructure/Services/StripePaymentGateway.cs),
[payment state and reconciliation](backend/Infrastructure/Services/OrderPaymentService.cs),
[signed webhooks](backend/API/Controllers/StripeWebhooksController.cs),
[seller refunds](backend/Infrastructure/Services/SellerSalesService.cs),
[background worker](backend/API/Services/StripeReconciliationWorker.cs), and
[Angular payment step](client/src/app/features/checkout/steps/payment-step/payment-step.ts).

For evaluation, use the [Stripe sandbox verification checklist](docs/services/STRIPE_TEST_SETUP.md)
to demonstrate successful and declined payments, repeated intent requests,
invalid signatures, duplicate events, refunds, and recovery from missed webhooks.
This justification describes the implementation; it does not establish that
those end-to-end scenarios have passed. Record sandbox results separately.

## Individual Contributions

These are the principal contributions supported by the team plan and source
history, rather than claims of exclusive authorship. Challenge/solution entries
describe implementation problems and their code-level responses; individual
members should add any further personal account before evaluation.

| Member | Detailed contribution | Challenge and implementation response |
| --- | --- | --- |
| **ijoubair (A)** | Backend domain/schema and EF migrations; repository/specification/Unit of Work infrastructure; product API/search; API-key management/authentication; persisted notifications and event producers; catalog import/export and image-aware integration. Modules: frameworks, ORM, public API, notifications, import/export. | Sharing one relational model across catalog, accounts, images and orders required consistent mappings and migrations. Repositories/specifications centralize query behavior; constraints and seller ownership preserve domain boundaries. |
| **mbousset (B)** | Identity/account and permission flows; admin endpoints; buyer/seller order services and fulfillment transitions; transactional checkout/stock reservation; Stripe gateway, payment/refund state handling, webhook receipts, retry markers and reconciliation; server real-time events. Modules: user management, advanced permissions, Stripe, shared real-time. | SQL Server and Stripe cannot share one transaction. Persisted checkout identities, stable idempotency keys, attempt timestamps, receipt deduplication and reconciliation handle delayed/repeated events and uncertain outcomes. |
| **aazzaoui (C)** | Angular foundation/routing and signals state; catalog search/filter/detail; seller/product forms and image UI; shared components/theme/icons; responsive and RTL layouts; SignalR subscriptions/reconnect; notifications UI and import/export integration; revision-based cart work. Modules: frameworks, real-time, search, design system, RTL, shared notifications/import/export. | Concurrent sessions and connection loss could leave catalog/cart state stale. Reconnect refresh, event subscriptions, backend-validated cart commands and revision checks coordinate updates; shared components and logical CSS support consistent RTL screens. |
| **yanflous (D)** | Product-facing account/login/register/profile flows and validation; avatar UI; Google callback integration; following views; admin users/orders screens; checkout collaboration; Transloco setup, three language dictionaries and selection; Privacy Policy/Terms pages. Modules: OAuth, languages, shared user management/permissions. | Forms, navigation and error messages must work across authentication states and languages. Guards, localized dictionaries, common dialogs and shared form controls make those states explicit and reusable. |
| **imeslaki (E)** | Dockerfiles, Compose/service ordering, Nginx HTTPS/proxying, environment templates, Infisical provisioning and runtime mounts, Data Protection storage/certificates, admin bootstrap integration, CI and Discord workflows; product/avatar storage and validation; 2FA integration; rate-limit/OpenAPI integration; health, cron backup/restore/DR scripts; README/runbooks and presentation materials. Modules: file management, 2FA, health/status/DR; shared API/framework/payment integration. | Startup and persistent data span multiple containers and secret stores. Health gates and one-shot jobs order startup; validated secret publication blocks incomplete settings; named volumes retain data; backup markers and restore scripts support recovery. Image metadata and bytes use separate storage and need separate recovery coverage. |

The [Role E evidence guide](docs/ROLE_E_PRESENTATION.md) links historical commits
and current files, including shared integration work. Team-wide ownership and
remaining checklist items are in [Modules.md](docs/Modules.md); where those older
checklists disagree with current code, use the qualifications in this README.

### Mohamed Boussetta (`mbousset`) — Backend engineering contribution

**Role:** Backend Developer (Team B), with early backend foundations and extensive
cross-cutting integration work. My contributions span application structure,
ASP.NET Core Identity, account/role administration, Redis carts, multi-seller
orders, Stripe payments, SignalR, and failure/recovery paths. I also reviewed
and rebased integration PRs against concurrent team changes. The work is
collaborative rather than a claim of exclusive ownership over the whole API.

**Initial backend foundations and architecture.** I helped establish the
initial API/Core/Infrastructure project structure and the first controllers,
dependency-injection registrations and database-backed workflows. My early
integration work brought repository/specification access and consistent error
handling together in the evolving ASP.NET Core API
([PR #10](https://github.com/meslakiam/ft_transcendence/pull/10)).
Teammate A led the shared domain/schema and generic data-access infrastructure.

**Identity and account security.** I integrated ASP.NET Core Identity with
EF Core and implemented registration/account management, authenticated
profile/address updates, Google OAuth backend sign-in/callback handling,
user/role administration, soft deletion, admin bootstrap and security-related
session invalidation. I addressed owner checks and prevented deleted users
from accessing protected resources.
Evidence: [#24](https://github.com/meslakiam/ft_transcendence/pull/24),
[#55](https://github.com/meslakiam/ft_transcendence/pull/55),
[#56](https://github.com/meslakiam/ft_transcendence/pull/56),
[#70](https://github.com/meslakiam/ft_transcendence/pull/70),
[#114](https://github.com/meslakiam/ft_transcendence/pull/114).

**Redis, carts and catalog-to-order integration.** I implemented an
authenticated Redis shopping cart, payment metadata invalidation after cart
edits, seller-owner filtering and batching/refresh of product lookup requests
to avoid cart overload. I worked on product-owner/seller profiles and follow
list APIs.
Evidence: [#54](https://github.com/meslakiam/ft_transcendence/pull/54),
[#72](https://github.com/meslakiam/ft_transcendence/pull/72),
[#113](https://github.com/meslakiam/ft_transcendence/pull/113),
[#148](https://github.com/meslakiam/ft_transcendence/pull/148),
[#175](https://github.com/meslakiam/ft_transcendence/pull/175).

**Checkout, orders, fulfillment and inventory.** I helped deliver
authenticated checkout and buyer order history; one order per checkout with
separate seller-order splits; SQL-backed price/stock validation; transactionally
reserved stock; seller-owned sales list/detail/summary endpoints; and
ship/deliver/cancel transitions. Seller cancellation uses a Stripe partial
refund before releasing only that seller's stock. I implemented order-state
filters, counts, public delivery endpoints and admin order/refund views.
Evidence: [#81](https://github.com/meslakiam/ft_transcendence/pull/81),
[#83](https://github.com/meslakiam/ft_transcendence/pull/83),
[#131](https://github.com/meslakiam/ft_transcendence/pull/131),
[#132](https://github.com/meslakiam/ft_transcendence/pull/132),
[#146](https://github.com/meslakiam/ft_transcendence/pull/146).

**Stripe payments and reliability.** I integrated the backend Stripe gateway,
PaymentIntent creation, signed webhook validation, payment state transitions,
processed-event deduplication, full and partial refunds, timed unpaid-order
expiry and background reconciliation of missed events. Later fixes hardened
idempotency keys against database-reset collisions, validated checkout metadata,
and tracked uncertain external operations to avoid unsafe repeated requests.
This is a multi-service consistency challenge: Stripe and SQL Server cannot
commit in a single database transaction. Changes require test-mode integration
testing beyond successful CI compilation.
Evidence: [#84](https://github.com/meslakiam/ft_transcendence/pull/84)–[#87](https://github.com/meslakiam/ft_transcendence/pull/87),
[#120 fix](https://github.com/meslakiam/ft_transcendence/pull/134),
[#162](https://github.com/meslakiam/ft_transcendence/pull/162),
[#204](https://github.com/meslakiam/ft_transcendence/pull/204).

**SignalR and authorization-safe realtime.** I introduced the authenticated
SignalR hub and server event sender, then extended it to public catalog
broadcasts, seller-page groups, private buyer order updates, admin-only group
updates and visitor connections. Online presence handles multiple tabs; later
hardening addressed access boundaries and error handling.
Evidence: [#69](https://github.com/meslakiam/ft_transcendence/pull/69),
[#149](https://github.com/meslakiam/ft_transcendence/pull/149),
[#164](https://github.com/meslakiam/ft_transcendence/pull/164),
[#174](https://github.com/meslakiam/ft_transcendence/pull/174).

**Admin workflows, security and maintenance.** My work includes user roles,
soft-deletion protections, admin orders/refunds, search parameter validation,
user avatar URLs in paginated admin responses, seller ownership privacy,
review and conflict resolution.
Evidence: [#70](https://github.com/meslakiam/ft_transcendence/pull/70),
[#114](https://github.com/meslakiam/ft_transcendence/pull/114),
[#132](https://github.com/meslakiam/ft_transcendence/pull/132),
[#186](https://github.com/meslakiam/ft_transcendence/pull/186),
[#203](https://github.com/meslakiam/ft_transcendence/pull/203).

**42 module attribution:** The modules where I made substantial backend
contributions are real-time features (Major, 2), standard user management
(Major, 2), advanced permissions (Major, 2) and custom Stripe/payment lifecycle
(Major, 2): **8 major-module points of contribution scope**, not 8 personal
points awarded. I also contributed to shared frameworks, ORM, OAuth and
catalog/search integration. Scoring is project-wide and depends on evaluator
acceptance; modules are not assigned individually or counted twice.

**Learning and AI use:** I documented ASP.NET Core/EF Core learning in my
[Notion journal](https://app.notion.com/p/3deb71edad8c802bbdd8c7a5155cc37a).
AI tools assisted with explanations, draft code/reviews and documentation; I
reviewed proposed changes with GitHub diffs, build checks and peer feedback.
Passing a build is not equivalent to demonstrating Stripe/SQL race correctness.

See the [Role B engineering evidence guide](docs/ROLE_B_CONTRIBUTIONS.md) for
the project timeline, architecture walkthrough, PR citations and presentation
checklist.

## Operations and Recovery

### Make commands

| Command | Purpose |
| --- | --- |
| `make` / `make up` | Create missing `.env` and secrets, then build/start the stack. |
| `make env` | Copy `.env.development.example` to `.env` only when missing. |
| `make dev` / `make prod` | Replace `.env` with the matching template, fetch secrets, build and start the stack. `development` / `production` are equivalent commands. |
| `make secrets` | Sign in and fetch infrastructure secrets into the local `secrets/` directory. |
| `make infisical-login` | Sign in or renew the Infisical session using a Compose container. |
| `make backup` | Back up the configured database and remove expired backups. |
| `make backup-logs` | Show output from the backup container. |
| `make restore` | Restore the newest backup for the configured database. |
| `make disaster-backup` | Create a portable archive with a fresh database backup, configuration, and secrets. |
| `make disaster-restore` | Rebuild and restore from the newest portable archive. |
| `make ps` | Show all Compose containers, including stopped services. |
| `make down` / `make clean` | Stop and remove containers; preserve data volumes and secrets. |
| `make fclean` | Remove containers, data volumes, and local images; preserve secrets. |
| `make prune` | Delete all containers, unused images, removable networks, build cache, and unused named/anonymous volumes across the current Docker daemon, including other projects. |
| `make re` | Reset local data and start again with the existing secrets. |

See [the script guide](scripts/README.md) for each script's purpose and caller.

`make fclean` and `make re` delete local database, Redis and uploaded image data,
as well as the Data Protection key ring.
They preserve the external `mssql-backups` volume.
The external `souqcraft-infisical-auth` volume also survives cleanup; fetched
Google settings are recreated after `fclean`.

`make prune` also deletes `.env` and the external backup and Infisical login volumes.
It removes running containers first, so their volumes and images become unused.
Docker's built-in networks remain. Other repository files, local `secrets/`,
and remote Infisical secrets remain. After pruning, use `make infisical-login`
before starting the app again.

### Infrastructure secrets through Infisical

`make secrets` and `make up` read the existing `souqCraft` project, `dev`
environment. Passwords come from `/passwords` (`DB_SA_PASSWORD`, `ADMIN_PASSWORD`),
TLS files from `/TLS-certificate` (`dev.crt`, `dev.key`), and Data Protection
files from `/dataprotection-certificate` (`certificate.pem`, `private.pem`).
Override the folder identifiers with `INFISICAL_PASSWORDS_PATH`,
`INFISICAL_TLS_PATH`, and `INFISICAL_DP_PATH` in `.env`. The current login only
needs read access. The Bash fetcher never creates or updates Infisical entries
and never generates replacement passwords or certificates.

Runtime files remain in ignored `secrets/` for the existing Compose mounts.
The API receives passwords and Data Protection files, nginx receives HTTPS
files, and database jobs receive only the database password. The entire set is
fetched and certificate pairs validated before local runtime files are updated.
Missing/empty entries and connection/access failures stop startup and preserve
existing files. See the [infrastructure secret guide](docs/INFISICAL_INFRASTRUCTURE_SECRETS.md).

### Google OAuth through Infisical

Google OAuth settings live in the `souqCraft` Infisical project, Development
environment (`dev`), under `/google-auth`. Create these three separate entries:

```text
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
FRONTEND_AUTH_CALLBACK_URL
```

Use a development OAuth client and the plain callback value
`https://localhost:8443/account/auth-callback`. Replace any exposed Google client
secret in Google's console and update its Infisical entry.

For Google OAuth, the shared `.env` contains only the Infisical project ID, domain,
environment slug, and folder path. Defaults point to the existing `souqCraft` project on
US Cloud; these identifiers are safe to commit. Update them when using a different
project or environment. Do not put Google values, Infisical tokens, or account
passwords in `.env` or Docker build arguments.

Run `make` from an interactive terminal. The `infisical-login` Compose service
checks the saved session and prompts for browser sign-in when needed. Select the
organization containing `souqCraft`, then paste the browser token into the CLI
prompt if the browser cannot reach the container. No host Infisical CLI is needed.
To choose another account or renew access explicitly, run `make infisical-login`.

Compose starts the `google-secrets` job, which fetches only the three named values
using the pinned Infisical CLI image. It writes them to a Docker volume, publishes
the complete set together, and exits. The API waits for that job to succeed and
reads the files from `/run/secrets/google/current`. Only the API mounts this volume
read-only; Google values are absent from its container environment and image.
Missing, empty, or inaccessible settings stop startup without printing values.
`Program.cs` calls `AddGoogleOAuthSecrets`; the file loading and configuration-key
mapping live in `API/Extensions/GoogleOAuthConfigurationExtensions.cs`.

Infisical login credentials use a separate external volume named
`souqcraft-infisical-auth`. Only CLI login and fetch services mount it.
`make clean` and `make fclean` preserve the login. The volume contains sensitive credentials;
anyone with Docker administrator access can access it. Deleting the host
`secrets/` folder does not remove the Infisical copies or login. `fclean` removes
the runtime Google volume; the next `make` recreates it.

For direct Compose use, first prepare the existing local files with `make secrets`,
create the external volumes (`souqcraft-infisical-auth` and `mssql-backups`), and
run `docker compose run --rm --no-deps infisical-login`. Then run
`docker compose up -d --build`. After changing values in Infisical, run `make`
again so the fetch job runs, then `docker compose restart api` if the API was
already running. The API reads Google settings when its process starts.

### Stripe test setup

Follow the [Stripe test setup guide](docs/services/STRIPE_TEST_SETUP.md) for
private API credentials, public HTTPS webhook setup, the frontend publishable
key, and the payment/refund/reconciliation test checklist. Stripe credentials
are fetched from Infisical `/stripe` into a separate Docker volume mounted
read-only by the API. Set `STRIPE_ENABLED=true` in `.env` after provisioning
`Stripe__SecretKey`, `Stripe__WebhookSecret`, and `Stripe__PublishableKey` in the
configured environment. Set it to `false` to start without Stripe. The API returns
only the publishable key to Angular at runtime. The fetch job reuses the existing
Infisical login and accepts Stripe test keys.

### Daily database backup

See the [DevOps database backup guide](docs/DEVOPS_DATABASE_BACKUPS.md) for the
file-by-file explanation, configuration, cleanup behavior, and test results.

Start the application and its backup container:

```sh
make up
```

Configure these settings in `.env` (defaults are in `.env.development.example`):

```dotenv
DB_SERVER=mssql,1433
DB_NAME=Ecommerce
DB_USER=sa
DB_SA_PASSWORD_FILE=/run/secrets/db_sa_password
BACKUP_SCHEDULE="0 4 * * *"
BACKUP_RETENTION_DAYS=7
```

`0 4 * * *` means **4 AM every day, Africa/Casablanca time**. Retention is
the number of days to keep backups. The password is read from the secret file
configured by `DB_SA_PASSWORD_FILE`. Run `make up` after changing these values.

The `backup` service uses the `backup` target in `sqlServer/Dockerfile`.
Its entrypoint passes the settings to cron, then keeps cron running with
`cron -f`. No host cron job is needed.
The container uses its own timezone data; a host with older timezone data may
show a different time.

Run a backup now or view the logs:

```sh
make backup
make backup-logs
```

The shell script uses the configured connection, password secret, and database
name to run `BACKUP DATABASE`. SQL Server writes the backup
into the volume shared by both containers. The script contains no Docker
commands; those are in the Makefile.

`COPY_ONLY` keeps the normal backup base unchanged. `CHECKSUM` adds integrity
checks. `sqlcmd -b` and `set -e` stop the script on failure.

After a successful backup, the script deletes that database's backup files
older than `BACKUP_RETENTION_DAYS`. If the backup fails, it keeps the old
backups. The computer, SQL Server, and backup container must be running at 4 AM.

Backups are stored in the external Docker volume `mssql-backups`, mounted at
`/var/opt/mssql/backup`. Container replacement and project cleanup preserve it,
including `docker compose down -v`. To deliberately delete backups, remove
containers using the volume, then run `docker volume rm mssql-backups`.
`docker volume prune -a` can also delete it when unused. Both volumes share the
same host, so host/disk failure can still lose both.

### Restore a database backup

Run `make up` first so SQL Server is running and the backup image includes the
restore script. Then run:

```sh
make restore
```

**This replaces the database configured by `DB_NAME`, losing changes made after
that backup.** The script automatically selects the newest `${DB_NAME}_*.bak`
by the timestamp in its filename. No restore filename is needed in `.env`.
Database and backup names accept only letters, numbers, `_`, `-`, and `.`.
The command checks that a backup exists before stopping the API and backup
scheduler, then checks the backup with
`RESTORE VERIFYONLY`, restores it, and restarts both services after success.
If it fails, they stay stopped so you can inspect the error and retry.
If no backup exists, services are left as they are. Run `make backup` before
trying again. Manual backups use a temporary container, so the scheduler can
be stopped; SQL Server must be running.

This restores SQL data from this stack's full backups using their original file
paths. Redis data, uploaded image files, and secrets are not restored.

### Disaster recovery

Normal backups live on the Docker host. To prepare for losing that host or its
disk, run:

```sh
make disaster-backup
```

This creates `disaster-backup/disaster_<timestamp>.tar.gz`, containing a fresh
SQL backup, `.env`, `secrets/`, and `source-commit.txt`. **Copy the archive to
another computer or external drive.** Keeping it on this disk does not protect
against losing the disk. The archive contains passwords and private keys;
keep it private. The folder is ignored by Git and Docker builds.

To use another folder, set it in `.env`:

```dotenv
DISASTER_BACKUP_DIR="/path/to/backups"
```

Both `make disaster-backup` and `make disaster-restore` read this setting.
The Make targets call the disaster scripts, which handle Docker commands,
archives, and temporary-folder cleanup.
You can override it for one command:

```sh
make disaster-backup DISASTER_BACKUP_DIR="/path/to/backups"
make disaster-restore DISASTER_BACKUP_DIR="/path/to/backups"
```

Paths can be absolute or relative to the project root and can contain spaces.
The backup command creates the folder if needed. Without a setting, it uses
`disaster-backup/`. The destination must be
writable and available on this computer, such as a mounted external drive.
Restore uses the newest disaster archive in that folder.
If `.env` was lost, pass `DISASTER_BACKUP_DIR` on the command line so recovery
can find the archive before restoring `.env`.

On a replacement computer with the tools and Infisical access listed in
[Prerequisites](#prerequisites):

1. Clone this repository and check out the commit recorded in the archive's
   `source-commit.txt`. Commit your recovery scripts before relying on this
   procedure, so that checkout includes them.
2. Put the saved archive in `disaster-backup/` or your chosen backup folder.
3. Run `make infisical-login` to prepare the external volumes and authenticate
   against the correct Infisical account. Create `.env` with `make env` first if
   it is missing, and configure the appropriate Infisical domain.
4. Run `make disaster-restore` (with `DISASTER_BACKUP_DIR` if changed), then `make ps`.

The command restores configuration and secrets, starts SQL Server, imports the
archived database backup, then builds and starts the complete stack. Internet
access is needed for images and dependencies that are not cached. The archive
does not include application source, Docker images, uploaded image files, the
Data Protection key ring, Redis data, or the Infisical login volume. SQL image
metadata is restored, but uploaded image bytes need a separate copy of the
`image-uploads` volume. Redis starts empty on a new host. Final startup still
requires authorized access to the remote Google, infrastructure and enabled
Stripe settings in Infisical. There is no automatic transfer to another machine.

**Disaster restore replaces the configured database and local configuration.**
Test it on a disposable machine or isolated stack, keeping your original host
and backups intact. In Swagger, confirm a known product from the saved backup
exists after recovery. Data created after that backup will be absent.

## Repository Layout

```text
ft_transcendence/
├── backend/
│   ├── API/                 # Controllers, Identity, DTOs, hubs, application wiring
│   ├── Core/                # Domain entities, interfaces, specifications, options
│   ├── Infrastructure/      # EF context/migrations, repositories, Stripe/Redis/storage
│   └── Ecommerce.slnx
├── client/                  # Angular app, shared UI, translations, asset build
├── nginx/                   # HTTPS gateway, routing, static files, proxy policies
├── sqlServer/               # SQL Server/backup images and entrypoint
├── scripts/                 # Secret provisioning, startup, backup/restore tooling
├── docs/                    # Planning, specifications, service guides, test checklists
├── presentations/           # Presentation sources and exported artifacts
├── .github/workflows/       # Application/deployment build checks, PR notifications
├── .env.development.example
├── .env.production.example
├── docker-compose.yml
├── Makefile
├── LICENSE
└── README.md
```

### Migrations and storage

The backend Dockerfile has `build`, `efupdate`, `publish`, and `runtime` stages.
The `ef-update` job uses Infrastructure as its migration project and API as its
startup project, applying `StoreContext` migrations before the API starts.

To create a migration with the matching host EF CLI (`10.0.11`):

```sh
make secrets
DB_SA_PASSWORD_FILE="$PWD/secrets/db_sa_password" \
  dotnet ef migrations add MigrationName \
  --project backend/Infrastructure/Infrastructure.csproj \
  --startup-project backend/API/API.csproj \
  --context StoreContext --output-dir Migrations
```

Review the generated change before applying it to a database. The SQL service
name `mssql` resolves inside Compose; it is not a host-exposed database endpoint.
See [EF service workflow](docs/services/EF_UPDATE_SERVICE.md).

Persistent volumes store SQL data, Redis, image uploads, Data Protection keys,
frontend assets and runtime secrets. `mssql-backups` and
`souqcraft-infisical-auth` are external volumes preserved by normal Compose
cleanup; `make prune` can remove them. Local fetched secret files live in ignored
`secrets/`. Provisioning restricts parent directories and makes mounted files
readable to container users. Docker administration grants access to these files
and volumes.

## Known Limitations and Verification

- Module gaps are recorded in the [Modules](#modules) table: endpoint count,
  notification coverage, browser evidence, and the missing frontend status page.
- Google and Stripe require external account configuration. Disabling Stripe
  leaves payment operations unavailable; it is not a complete payment demo.
- Payments use Stripe sandbox configuration. Seller splits are internal order
  accounting; Stripe Connect onboarding and automatic seller payouts are absent.
- Notifications do not yet cover every defined order/payment lifecycle event.
  Shop follows are directional; private chat is not implemented.
- Two-factor setup/login exists, but no recovery-code interface is provided.
- Import/export supports CSV and JSON ZIP packages, without XML.
- A fresh clone requires authorized Infisical access and pre-existing remote
  settings. Development certificates can require local browser trust.
- A recent backup marker proves recorded backup completion, not successful
  restoration. The disaster archive omits uploads, Data Protection keys, Redis,
  and the Infisical session; protect and test those separately as needed.
- CI validates builds and deployment configuration/images. Runtime OAuth,
  payments, concurrent sessions, browsers and recovery need recorded manual
  results. [FEATURE_TESTING.md](docs/FEATURE_TESTING.md) contains procedures and
  expected outcomes, not a blanket assertion that they passed.

## Resources

### Documentation and learning references

- [Angular documentation](https://angular.dev/overview): components, routing,
  forms and application structure.
- [ASP.NET Core documentation](https://learn.microsoft.com/en-us/aspnet/core/overview?view=aspnetcore-10.0):
  the HTTP framework, configuration and middleware.
- [Entity Framework Core](https://learn.microsoft.com/en-us/ef/core/): relational
  mappings, queries and migrations.
- [ASP.NET Core SignalR](https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction?view=aspnetcore-10.0):
  server-to-client real-time communication.
- [Docker Compose documentation](https://docs.docker.com/compose/): services,
  volumes, networks and dependency orchestration.
- [Stripe webhooks](https://docs.stripe.com/webhooks) and
  [idempotent requests](https://docs.stripe.com/api/idempotent_requests): payment
  events, signature verification and safe provider retries.
- [Course study map and credits](docs/COURSE.md): the team's e-commerce learning
  material and assigned sections covering ASP.NET Core, Angular, Redis and
  Stripe. The original course title/author/link are not recorded in that file;
  add the precise attribution before submitting. Marketplace ownership,
  operational tooling and other project-specific extensions are described in
  the [project plan](docs/TRANSCENDENCE.md).

### Project guides

- [Team plan](docs/TEAM_PLAN.md) and [module ownership](docs/Modules.md).
- [Service documentation](docs/services/) and [script guide](scripts/README.md).
- [Infrastructure secrets](docs/INFISICAL_INFRASTRUCTURE_SECRETS.md),
  [Data Protection](docs/data-protection-setup.md), and
  [Stripe sandbox setup/testing](docs/services/STRIPE_TEST_SETUP.md).
- [Image uploads](docs/image-uploads.md),
  [product image tests](docs/product-image-uploads.md), and
  [avatar uploads](docs/avatar-image-uploads.md).
- [Health reporting](docs/health-checks-and-status.md),
  [database backups/recovery](docs/DEVOPS_DATABASE_BACKUPS.md), and
  [feature testing](docs/FEATURE_TESTING.md).
- [Backend validation audit](docs/BACKEND_VALIDATION_AUDIT.md) and
  [payment validation audit](docs/PAYMENTS_VALIDATION_AUDIT.md).

### AI usage

For this README revision, **OpenAI Codex** was used to inspect repository code,
configuration, Git history and existing team documents; compare the README with
the supplied 42 requirements; draft the English documentation, feature/module
and contribution tables; derive the schema diagram from EF entities/mappings;
and check local links and document consistency. The affected deliverable for
this task is the root `README.md`; this task does not change application code.

Earlier AI use in application development has not been confirmed by the team
for this revision. **Before evaluation, each member must disclose any earlier
AI-assisted tasks and the specific files/components concerned**, including
code generation, debugging, translation, research or tests if applicable. The
paragraph above records verified use in this documentation task and must not
be read as a claim that no other AI assistance occurred. Each contributor is
responsible for reviewing, understanding and explaining submitted work.

## License

The repository includes an [MIT License](LICENSE). Preserve the license and
copyright notice when reusing the code.
