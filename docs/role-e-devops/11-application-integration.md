# 11 — Backend and frontend integration beyond deployment

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [Health](10-health-and-status.md) · Next: [Evidence](12-evidence-and-timeline.md)

## Presentation message

“My history also contains product/backend implementation and broad application integration. I can explain those connections while crediting the team's shared architecture and frontend work.”

## Product API and shared backend

`20795414` adds the product controller scaffold. `486bbf96` implements early product actions and models. `6893d17e` contains a much broader change: repository/specification classes, product queries/configuration, errors, rate limiting, migration changes, and frontend integration. `e669b3fa` refactors image-aware product behavior into services and extends controller/DTO paths.

The current product flow is:

```text
ProductsController
  -> IProductService / ProductService
       -> IGenericRepository<Product>
            -> SpecificationEvaluator + StoreContext
                 -> SQL Server
       -> ICacheService / Redis
       -> IImageService / uploaded files
       -> team notification and real-time services
```

The original plan assigns much of the shared data architecture to A. The presence of these paths in a broad commit under your identity supports contribution/integration evidence, not sole authorship of all architecture. Current product services also include later team changes for stock, follows, notifications, imports, and real-time behavior.

## Explain specifications and pagination

`ProductSpecParams` normalizes the incoming query: page index is at least 1, page size defaults to 6 and is capped at 50, brand/type values support comma-separated inputs, search is trimmed/lowercased, and current code supports product IDs and owner filtering.

`ProductSpecification` defines criteria, ordering, and paging. `SpecificationEvaluator` converts the specification to LINQ over the EF query. `GenericRepository` executes the query and provides list/get/count/save operations. Counting applies criteria without page slicing so a response can include total results alongside the requested page.

`Pagination<T>` carries page index, page size, total count, and data. Distinct brand/type specifications supply filter choices. SQL model configurations define database column/relationship rules separately from the HTTP request DTOs.

## Image-aware cache integration

`ProductCacheExtention.cs` (the on-disk filename has this spelling) contains `ProductCacheExtensions`. Current cache keys incorporate the product-cache version and request parameters. Mutation invalidation increments the version, so later reads use fresh keys; cached values also have a five-minute duration.

This is logical invalidation. Incrementing a version does not synchronously delete all old physical Redis keys. The Redis cache implementation is shared supporting infrastructure and was not independently attributed to you by the selected file evidence.

## Small integration fixes

- `f5e1a7ad`: API-key authentication scheme registration and an earlier product-controller restriction. Current auth placement has changed.
- `64f96453`: inject and await the notification service during account registration instead of calling an uninitialized field.
- `71ea42e6`: align Google's verified-email JSON mapping and controller lookup.
- `ce4f709a`: adjust Angular build budgets so the build accepts the configured application size. This changes a threshold, not the bundle's actual size.
- `61eb421f`: replace frontend Google credential configuration with server-managed sign-in integration/settings.

## Frontend contribution boundaries

`9e14acb3` introduces the Angular scaffold, client Docker build, and asset publication. `6893d17e` records broad changes across app configuration, routes, account forms, shop/filter/product-card screens, header/footer, language/theme services, translations, and styles.

The current UI has substantial later contributions from C/D and other teammates. For these paths say, “I integrated this frontend structure/build path,” unless a focused diff supports a stronger claim. Their inclusion in the file catalog ensures none of the recorded paths disappears from the contribution record.

| Current file group | What to explain |
| --- | --- |
| `app.config.ts`, `app.routes.ts`, `main.ts` | Bootstrap, dependency providers, and lazy route loading |
| Account service/screens | HTTP account interactions, login/register UI, and avatar integration |
| Shop service/screens/filter dialog | Query parameters, product state, filter/search/sort/page interactions |
| Header/footer/app shell | Shared navigation and layout around the router outlet |
| Language service and `i18n/*.json` | Translation keys and direction switching for Arabic |
| Theme service/styles | Light/dark presentation and shared design variables |
| Environment files | Browser API base URL; public build configuration rather than a secret store |
| Angular/TypeScript/package files | Build behavior, dependencies, compile options, and lockfile |

## What to show

Trace `GET /api/products` through its controller, service, cache, specification, and repository. Then trace the frontend shop service that consumes its pagination response. Explain where your upload/rate-limit/deployment work connects to team-owned marketplace behavior.

Sources: [pagination/specification guide](../backend-specifications-pagination.md), [product controller](../../backend/API/Controllers/ProductsController.cs), [product service](../../backend/API/Services/ProductService.cs), [shop service](../../client/src/app/core/services/shop.service.ts). Every historical path has an entry in the [Backend](14-files-backend.md), [Frontend](15-files-frontend.md), or [Historical](17-files-history.md) catalog.
