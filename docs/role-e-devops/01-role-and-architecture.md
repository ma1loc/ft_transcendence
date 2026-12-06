# 01 — My role and the application architecture

[Presentation](../ROLE_E_PRESENTATION.md) · Next: [Containers and startup](02-containers-and-startup.md)

## Presentation message

“As Role E, I worked on DevOps and feature development. I helped make the team's application repeatable to build and operate, and connected infrastructure concerns to real product features.”

## Where the role comes from

[TEAM_PLAN.md](../TEAM_PLAN.md) and [Modules.md](../Modules.md) provide the original project context. This presentation covers Docker, HTTPS, secrets, CI, uploads, health checks, backups, recovery, and technical documentation. [ROLE_E_WORKFLOW.md](../ROLE_E_WORKFLOW.md) is an older learning/completion roadmap; [ROLE_A_E_WORKFLOW.md](../ROLE_A_E_WORKFLOW.md) provides additional historical context.

Those files establish intended responsibility. Actual commits establish contributions. Current source establishes delivered behavior. These are different kinds of evidence: an unchecked October plan does not prove that a November implementation is missing; a checked task does not prove who wrote it or that it passed runtime acceptance tests.

## Explain the layers

| Part | Responsibility | Example |
| --- | --- | --- |
| Angular | Browser pages, forms, state, navigation, translations | Product page submits multipart form data |
| Nginx | HTTPS entry point, static frontend delivery, request forwarding | `/api/products` reaches the API |
| API project | HTTP handling, dependency registration, authentication, application services | `ProductsController` calls `IProductService` |
| Core project | Entities, interfaces, specifications, domain-facing input models | `Image`, `IImageService`, `ProductInput` |
| Infrastructure project | SQL persistence, EF configuration, cache/storage/integration implementations | `ImageService`, `StoreContext` |
| SQL Server | Durable relational records | Users, products, image metadata, orders |
| Redis | Shared cache/cart state | Product cache and shopping carts |

The API, Core, and Infrastructure projects are compiled into one deployed backend. Multiple supporting containers do not make these projects independent microservices.

## Follow one product request

1. The browser requests `/api/products` through the same HTTPS origin serving Angular.
2. Nginx forwards the request to `api:8080` with controlled forwarding headers.
3. ASP.NET applies middleware, endpoint rate limits, and controller routing.
4. The controller calls the product service, which can use Redis and the repository/specification query path.
5. EF Core queries SQL Server; the result includes product image metadata and image URLs.
6. The browser fetches image bytes through `/api/images/...`, served from the API's upload volume.

## Source and file references

- [Backend solution](../../backend/Ecommerce.slnx), [API project](../../backend/API/API.csproj), [Core project](../../backend/Core/Core.csproj), [Infrastructure project](../../backend/Infrastructure/Infrastructure.csproj).
- [API startup](../../backend/API/Program.cs), [Compose](../../docker-compose.yml), [Angular routes](../../client/src/app/app.routes.ts).
- Per-file evidence: [Backend catalog](14-files-backend.md), [Frontend catalog](15-files-frontend.md), [Documentation catalog](16-files-documentation.md).

## Defense questions

**Why is this one backend?** The three .NET projects have layer responsibilities and share one deployed API process.

**How do you prove a personal contribution?** Show a focused commit diff and explain its effect on current source. Use broad sync commits as integration evidence with appropriate attribution.

**What did the operational work enable?** Repeatable builds/startup, persistent state, protected configuration, controlled public access, health visibility, and recovery procedures.
