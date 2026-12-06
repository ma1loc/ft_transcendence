# File references — Backend

[Presentation](../ROLE_E_PRESENTATION.md) · [Attribution and timeline](12-evidence-and-timeline.md)

This catalog contains **70 paths** from the selected contribution history. Each path has its own explanation and commit references. `A` = added, `M` = modified, `D` = deleted, `R` = combined merge-resolution evidence. An operation describes the historical diff, not proof of sole original authorship.

The purpose describes the reviewed current file when it exists. Shared files include later team changes. Historical absence does not mean you personally deleted the path: consult the listed operations. Generated/scaffold imports and broad integration work are identified explicitly.

Related catalogs: [Infrastructure](13-files-infrastructure.md), [Backend](14-files-backend.md), [Frontend](15-files-frontend.md), [Documentation](16-files-documentation.md), [History](17-files-history.md).

<a id="file-013"></a>
## `backend/API/API.csproj`

Defines the API project's framework, package dependencies, and references to shared layers, including health/OpenAPI/image-related integration dependencies. This is a shared project configuration.

**Source:** [backend/API/API.csproj](../../backend/API/API.csproj) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [6651bc3c](12-evidence-and-timeline.md#commit-6651bc3c) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-015"></a>
## `backend/API/Controllers/AccountController.cs`

Handles account operations and delegates avatar replacement/removal to IAvatarService. Your focused changes integrate uploads and fix notification-service injection/awaiting; the complete account system is shared team work.

**Source:** [backend/API/Controllers/AccountController.cs](../../backend/API/Controllers/AccountController.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [64f96453](12-evidence-and-timeline.md#commit-64f96453) `M`, [9705cd9d](12-evidence-and-timeline.md#commit-9705cd9d) `R`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-016"></a>
## `backend/API/Controllers/BaseApiController.cs`

Supplies ApiController metadata, the api/[controller] route convention, and a reusable paginated result helper built on repository/specification calls.

**Source:** [backend/API/Controllers/BaseApiController.cs](../../backend/API/Controllers/BaseApiController.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-017"></a>
## `backend/API/Controllers/CartController.cs`

Contains the current cart command/read interface. Your upload-era changes adapted integration to the product/image shape; later Redis command and cart-concurrency logic belongs to the wider team history.

**Source:** [backend/API/Controllers/CartController.cs](../../backend/API/Controllers/CartController.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9705cd9d](12-evidence-and-timeline.md#commit-9705cd9d) `R`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-018"></a>
## `backend/API/Controllers/GoogleAuthController.cs`

Coordinates external Google sign-in. Your focused correction aligns the verified-email claim lookup with the email_verified JSON mapping; this does not attribute the full controller to you.

**Source:** [backend/API/Controllers/GoogleAuthController.cs](../../backend/API/Controllers/GoogleAuthController.cs) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [71ea42e6](12-evidence-and-timeline.md#commit-71ea42e6) `M`.

<a id="file-019"></a>
## `backend/API/Controllers/IntegrationProductsController.cs`

Exposes the integration product API using shared services/authentication. Your image change adapts product creation/update mapping and upload-compatible behavior within a team feature.

**Source:** [backend/API/Controllers/IntegrationProductsController.cs](../../backend/API/Controllers/IntegrationProductsController.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-020"></a>
## `backend/API/Controllers/ProductsController.cs`

Routes product reads and authenticated mutations to services, maps multipart DTOs, and now includes shared import/export actions. Your history spans scaffold, early endpoints, auth integration, and image-service refactoring.

**Source:** [backend/API/Controllers/ProductsController.cs](../../backend/API/Controllers/ProductsController.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [20795414](12-evidence-and-timeline.md#commit-20795414) `A`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [f5e1a7ad](12-evidence-and-timeline.md#commit-f5e1a7ad) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-021"></a>
## `backend/API/DTOs/AvatarUploadDto.cs`

HTTP multipart binding contract for the avatar image; keeps controller request handling separate from the Core stream descriptor.

**Source:** [backend/API/DTOs/AvatarUploadDto.cs](../../backend/API/DTOs/AvatarUploadDto.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-022"></a>
## `backend/API/DTOs/CreateProductDto.cs`

Validated multipart product creation fields and uploaded files, mapped into ProductInput before service execution.

**Source:** [backend/API/DTOs/CreateProductDto.cs](../../backend/API/DTOs/CreateProductDto.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-023"></a>
## `backend/API/DTOs/UpdateProductDto.cs`

Multipart product-edit fields, including new files and existing-image removal/order identifiers. Service ownership and membership checks enforce safe changes.

**Source:** [backend/API/DTOs/UpdateProductDto.cs](../../backend/API/DTOs/UpdateProductDto.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-025"></a>
## `backend/API/Errors/ApiErrorResponse.cs`

Shared structured error payload used by middleware and rate-limit rejections to present status/message/detail information consistently.

**Source:** [backend/API/Errors/ApiErrorResponse.cs](../../backend/API/Errors/ApiErrorResponse.cs) · **Deep explanation:** [Api](07-api-protection-and-docs.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-026"></a>
## `backend/API/Extensions/ClaimsPrincipalExtensions.cs`

User lookup helpers used by account integration, including loading user relations needed for address/avatar responses. Changes connect uploads to existing Identity behavior.

**Source:** [backend/API/Extensions/ClaimsPrincipalExtensions.cs](../../backend/API/Extensions/ClaimsPrincipalExtensions.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-027"></a>
## `backend/API/Extensions/ForwardedHeadersExtensions.cs`

Registers X-Forwarded-For/Proto handling with a one-hop limit and configured known proxies, allowing trusted gateway client/scheme information to reach the API.

**Source:** [backend/API/Extensions/ForwardedHeadersExtensions.cs](../../backend/API/Extensions/ForwardedHeadersExtensions.cs) · **Deep explanation:** [Https](04-https-and-networking.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-028"></a>
## `backend/API/Extensions/GoogleOAuthConfigurationExtensions.cs`

Reads the selected Google runtime files into Authentication:Google and frontend callback configuration, rejecting empty configured values before authentication setup.

**Source:** [backend/API/Extensions/GoogleOAuthConfigurationExtensions.cs](../../backend/API/Extensions/GoogleOAuthConfigurationExtensions.cs) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `A`.

<a id="file-029"></a>
## `backend/API/Extensions/HealthStatusExtensions.cs`

Maps /health/status, selects readiness/status checks, disables caching, returns summarized JSON, and maps degraded/unhealthy results to HTTP 503.

**Source:** [backend/API/Extensions/HealthStatusExtensions.cs](../../backend/API/Extensions/HealthStatusExtensions.cs) · **Deep explanation:** [Health](10-health-and-status.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `A`.

<a id="file-030"></a>
## `backend/API/Extensions/ProductCacheExtention.cs`

Defines current product cache key/version helpers and invalidation. The filename retains Extention while the class is ProductCacheExtensions; mutations increment a version instead of deleting every old key immediately.

**Source:** [backend/API/Extensions/ProductCacheExtention.cs](../../backend/API/Extensions/ProductCacheExtention.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-031"></a>
## `backend/API/Extensions/ProductMappingExtensions.cs`

Converts HTTP product DTOs/files into Core ProductInput/ImageUpload structures, keeping ASP.NET form-file types at the API boundary.

**Source:** [backend/API/Extensions/ProductMappingExtensions.cs](../../backend/API/Extensions/ProductMappingExtensions.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-032"></a>
## `backend/API/Extensions/RateLimitingExtensions.cs`

Defines per-IP fixed-window API limits, per-IP hub concurrency limits, JSON rejection responses/Retry-After, and ordinary-bucket bypass for exact Stripe webhook POSTs.

**Source:** [backend/API/Extensions/RateLimitingExtensions.cs](../../backend/API/Extensions/RateLimitingExtensions.cs) · **Deep explanation:** [Api](07-api-protection-and-docs.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [993839eb](12-evidence-and-timeline.md#commit-993839eb) `R`.

<a id="file-033"></a>
## `backend/API/Extensions/StripeConfigurationExtensions.cs`

Loads the three selected Stripe files into application configuration. Accepts an entirely empty disabled set; otherwise requires test secret/public keys and a signing-secret format.

**Source:** [backend/API/Extensions/StripeConfigurationExtensions.cs](../../backend/API/Extensions/StripeConfigurationExtensions.cs) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `A`.

<a id="file-034"></a>
## `backend/API/HealthChecks/BackupFreshnessHealthCheck.cs`

Defines backup-status options and checks a timestamp using TimeProvider. Missing/stale/invalid/future/unreadable metadata degrades status without being a SQL/Redis readiness check.

**Source:** [backend/API/HealthChecks/BackupFreshnessHealthCheck.cs](../../backend/API/HealthChecks/BackupFreshnessHealthCheck.cs) · **Deep explanation:** [Health](10-health-and-status.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `A`.

<a id="file-035"></a>
## `backend/API/Middleware/ExceptionMiddleware.cs`

Converts known request/domain exceptions to HTTP JSON errors, preserves request failure codes, and hides unexpected production exception detail; upload failures use these mappings.

**Source:** [backend/API/Middleware/ExceptionMiddleware.cs](../../backend/API/Middleware/ExceptionMiddleware.cs) · **Deep explanation:** [Api](07-api-protection-and-docs.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-036"></a>
## `backend/API/Program.cs`

Application composition root: secret adapters, Data Protection, DI, storage limits/static images, Identity, rate limiting, proxy trust, health/docs endpoints, shared services, and database/admin initialization. Many contributors have evolved this file.

**Source:** [backend/API/Program.cs](../../backend/API/Program.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [20795414](12-evidence-and-timeline.md#commit-20795414) `M`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [6651bc3c](12-evidence-and-timeline.md#commit-6651bc3c) `M`, [f5e1a7ad](12-evidence-and-timeline.md#commit-f5e1a7ad) `M`, [6e22efdf](12-evidence-and-timeline.md#commit-6e22efdf) `R`, [c4bfb7a7](12-evidence-and-timeline.md#commit-c4bfb7a7) `M`, [9705cd9d](12-evidence-and-timeline.md#commit-9705cd9d) `R`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`, [71ea42e6](12-evidence-and-timeline.md#commit-71ea42e6) `M`, [3d5e91aa](12-evidence-and-timeline.md#commit-3d5e91aa) `R`, [649b6e6d](12-evidence-and-timeline.md#commit-649b6e6d) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `M`, [ecccb83c](12-evidence-and-timeline.md#commit-ecccb83c) `R`, [993839eb](12-evidence-and-timeline.md#commit-993839eb) `R`, [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `M`.

<a id="file-037"></a>
## `backend/API/Properties/launchSettings.json`

Local dotnet launch profiles and developer listener/environment settings. Compose runtime settings are configured separately.

**Source:** [backend/API/Properties/launchSettings.json](../../backend/API/Properties/launchSettings.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`.

<a id="file-038"></a>
## `backend/API/RedisHealthCheck.cs`

Pings Redis through the shared multiplexer and reports healthy/unhealthy. Used by the readiness and JSON status endpoint selections.

**Source:** [backend/API/RedisHealthCheck.cs](../../backend/API/RedisHealthCheck.cs) · **Deep explanation:** [Health](10-health-and-status.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`.

<a id="file-039"></a>
## `backend/API/RequestHelpers/Pagination.cs`

Generic API response envelope for page index, page size, total matching count, and the current page of records.

**Source:** [backend/API/RequestHelpers/Pagination.cs](../../backend/API/RequestHelpers/Pagination.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-040"></a>
## `backend/API/Services/AdminAccountSeeder.cs`

Current first-admin bootstrap: checks active admins, validates mounted credential configuration, rejects an existing account collision, creates User/Admin membership, and handles rollback. Your evidence is merge-resolution participation; teammates also implemented and hardened it.

**Source:** [backend/API/Services/AdminAccountSeeder.cs](../../backend/API/Services/AdminAccountSeeder.cs) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Merge-resolution participation; this is not a sole-authorship claim for the current implementation.

**Commit evidence:** [3d5e91aa](12-evidence-and-timeline.md#commit-3d5e91aa) `R`, [ecccb83c](12-evidence-and-timeline.md#commit-ecccb83c) `R`.

<a id="file-041"></a>
## `backend/API/Services/AvatarService.cs`

Implements avatar ownership, replacement/removal, shared-context persistence, concurrency stamp updates, and compensating file cleanup after failed database work.

**Source:** [backend/API/Services/AvatarService.cs](../../backend/API/Services/AvatarService.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-042"></a>
## `backend/API/Services/IAvatarService.cs`

Application-service contract for updating/removing the signed-in user's avatar, called by the account controller.

**Source:** [backend/API/Services/IAvatarService.cs](../../backend/API/Services/IAvatarService.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-043"></a>
## `backend/API/Services/IProductService.cs`

Defines product read/write/filter-list service operations so controllers delegate business/upload behavior through one application contract.

**Source:** [backend/API/Services/IProductService.cs](../../backend/API/Services/IProductService.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-044"></a>
## `backend/API/Services/ProductService.cs`

Coordinates current product queries/cache, ownership, product/image validation, file save/delete compensation, metadata persistence, and shared notifications/realtime calls. The original image implementation has later team extensions.

**Source:** [backend/API/Services/ProductService.cs](../../backend/API/Services/ProductService.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-045"></a>
## `backend/API/appsettings.Development.json`

Development-specific logging/application defaults. It supplements shared settings; live credentials are supplied through configured secret paths.

**Source:** [backend/API/appsettings.Development.json](../../backend/API/appsettings.Development.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`.

<a id="file-046"></a>
## `backend/API/appsettings.json`

Shared runtime defaults, including 5 MiB image, 30 MiB request limits, and effective 100-per-60-second ordinary API allowance. Program binds these values into services/options.

**Source:** [backend/API/appsettings.json](../../backend/API/appsettings.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-048"></a>
## `backend/Core/Core.csproj`

Defines the shared Core project and its framework/build settings. It provides entities and contracts consumed by the deployed backend layers.

**Source:** [backend/Core/Core.csproj](../../backend/Core/Core.csproj) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`.

<a id="file-049"></a>
## `backend/Core/Entities/AppUser.cs`

Extends the Identity user with marketplace fields and the avatar reference. Your file-management work adds image linkage; broader user/security changes are team contributions.

**Source:** [backend/Core/Entities/AppUser.cs](../../backend/Core/Entities/AppUser.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9705cd9d](12-evidence-and-timeline.md#commit-9705cd9d) `R`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-050"></a>
## `backend/Core/Entities/BaseEntity.cs`

Common integer identity base for domain records used by the generic repository/specification constraints.

**Source:** [backend/Core/Entities/BaseEntity.cs](../../backend/Core/Entities/BaseEntity.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-051"></a>
## `backend/Core/Entities/Image.cs`

Image metadata entity covering original name, managed storage key/URL, content type, bytes, uploader, optional product association, and ordering.

**Source:** [backend/Core/Entities/Image.cs](../../backend/Core/Entities/Image.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-052"></a>
## `backend/Core/Entities/Product.cs`

Marketplace product model with ownership, stock/details, image collection, and a five-image maximum. Your history includes early product work and the image relationship change.

**Source:** [backend/Core/Entities/Product.cs](../../backend/Core/Entities/Product.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-053"></a>
## `backend/Core/Exceptions/ForbiddenException.cs`

Domain/application exception for ownership violations, translated by API middleware into HTTP 403.

**Source:** [backend/Core/Exceptions/ForbiddenException.cs](../../backend/Core/Exceptions/ForbiddenException.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-054"></a>
## `backend/Core/Exceptions/NotFoundException.cs`

Domain/application exception for absent records, translated by API middleware into HTTP 404.

**Source:** [backend/Core/Exceptions/NotFoundException.cs](../../backend/Core/Exceptions/NotFoundException.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-055"></a>
## `backend/Core/Interfaces/IGenericRepository.cs`

Generic persistence/query contract for record CRUD, specification queries, counts, and saving without forcing controllers to depend directly on EF implementations.

**Source:** [backend/Core/Interfaces/IGenericRepository.cs](../../backend/Core/Interfaces/IGenericRepository.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-056"></a>
## `backend/Core/Interfaces/IImageService.cs`

Storage contract for saving/deleting managed image content and current export reads. Keeps filesystem behavior behind an interface; later team work extends its usage.

**Source:** [backend/Core/Interfaces/IImageService.cs](../../backend/Core/Interfaces/IImageService.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-057"></a>
## `backend/Core/Interfaces/ISpecification.cs`

Contracts describing criteria, ordering, projection/distinct, and paging independently of concrete database-query execution.

**Source:** [backend/Core/Interfaces/ISpecification.cs](../../backend/Core/Interfaces/ISpecification.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-058"></a>
## `backend/Core/Models/ImageUpload.cs`

Core-friendly upload descriptor containing filename, content type, declared length, and stream factory, avoiding an ASP.NET IFormFile dependency in storage contracts.

**Source:** [backend/Core/Models/ImageUpload.cs](../../backend/Core/Models/ImageUpload.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-059"></a>
## `backend/Core/Models/ProductInput.cs`

Application input model for product fields, uploads, and image-removal/order requests after API DTO mapping.

**Source:** [backend/Core/Models/ProductInput.cs](../../backend/Core/Models/ProductInput.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-060"></a>
## `backend/Core/Options/ImageUploadOptions.cs`

Strongly typed per-image and request size settings, bound and validated during API startup.

**Source:** [backend/Core/Options/ImageUploadOptions.cs](../../backend/Core/Options/ImageUploadOptions.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-061"></a>
## `backend/Core/Specifications/BaseSpecification.cs`

Reusable specification implementation holding query criteria, ordering, projections, distinct/paging information, and criteria application for unpaged counts.

**Source:** [backend/Core/Specifications/BaseSpecification.cs](../../backend/Core/Specifications/BaseSpecification.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-062"></a>
## `backend/Core/Specifications/BrandListSpecification.cs`

Projects distinct brand names for shop filtering through the generic query infrastructure.

**Source:** [backend/Core/Specifications/BrandListSpecification.cs](../../backend/Core/Specifications/BrandListSpecification.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-063"></a>
## `backend/Core/Specifications/ProductSpecParams.cs`

Normalizes filter/search/sort/page input; current code clamps page index/size and supports owner and product-ID filtering.

**Source:** [backend/Core/Specifications/ProductSpecParams.cs](../../backend/Core/Specifications/ProductSpecParams.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-064"></a>
## `backend/Core/Specifications/ProductSpecification.cs`

Builds product matching criteria plus requested sort/paging, including current shared restrictions around deleted owners.

**Source:** [backend/Core/Specifications/ProductSpecification.cs](../../backend/Core/Specifications/ProductSpecification.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-065"></a>
## `backend/Core/Specifications/TypeListSpecification.cs`

Projects distinct product type names for filter controls through the shared specification infrastructure.

**Source:** [backend/Core/Specifications/TypeListSpecification.cs](../../backend/Core/Specifications/TypeListSpecification.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-066"></a>
## `backend/Ecommerce.slnx`

Solution manifest groups API/Core/Infrastructure for backend restore/build tooling. It represents projects in one application rather than separate deployed microservices.

**Source:** [backend/Ecommerce.slnx](../../backend/Ecommerce.slnx) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`.

<a id="file-070"></a>
## `backend/Infrastructure/Config/AppUserConfiguration.cs`

EF configuration for the user/avatar relationship and current soft-delete default. Your upload change introduces avatar mapping; later account behavior is shared.

**Source:** [backend/Infrastructure/Config/AppUserConfiguration.cs](../../backend/Infrastructure/Config/AppUserConfiguration.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-071"></a>
## `backend/Infrastructure/Config/ImageConfiguration.cs`

EF image constraints, unique non-null storage-key index, product sort index, cascade product relation, and restricted uploader relation.

**Source:** [backend/Infrastructure/Config/ImageConfiguration.cs](../../backend/Infrastructure/Config/ImageConfiguration.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-072"></a>
## `backend/Infrastructure/Config/ProductConfiguration.cs`

EF mappings for product column types/constraints and relationships, extended for the current marketplace/image model.

**Source:** [backend/Infrastructure/Config/ProductConfiguration.cs](../../backend/Infrastructure/Config/ProductConfiguration.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-073"></a>
## `backend/Infrastructure/Configuration/DatabaseConnection.cs`

Builds a SQL connection string using non-secret coordinates and a mounted password file, with explicit missing/empty handling and SQL-client escaping. Encryption is enabled with server-certificate trust configured.

**Source:** [backend/Infrastructure/Configuration/DatabaseConnection.cs](../../backend/Infrastructure/Configuration/DatabaseConnection.cs) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-075"></a>
## `backend/Infrastructure/Data/GenericRepository.cs`

Executes EF CRUD/specification/projection queries and unpaged criteria counts, and persists changes through StoreContext.

**Source:** [backend/Infrastructure/Data/GenericRepository.cs](../../backend/Infrastructure/Data/GenericRepository.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-077"></a>
## `backend/Infrastructure/Data/SeedData/products.json`

Initial product fixture data used by seeding. Your image change adapts seed product image metadata; it is data, not application logic.

**Source:** [backend/Infrastructure/Data/SeedData/products.json](../../backend/Infrastructure/Data/SeedData/products.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-078"></a>
## `backend/Infrastructure/Data/SpecificationEvaluator.cs`

Applies criteria, sort, distinct, projection, and page slicing to IQueryable before EF executes SQL.

**Source:** [backend/Infrastructure/Data/SpecificationEvaluator.cs](../../backend/Infrastructure/Data/SpecificationEvaluator.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-079"></a>
## `backend/Infrastructure/Data/StoreContext.cs`

Shared EF/Identity database context and model registration. Your history includes architecture integration and image DbSet/relationship changes; current domain coverage is team work.

**Source:** [backend/Infrastructure/Data/StoreContext.cs](../../backend/Infrastructure/Data/StoreContext.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [9705cd9d](12-evidence-and-timeline.md#commit-9705cd9d) `R`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-080"></a>
## `backend/Infrastructure/Data/StoreContextFactory.cs`

Design-time EF factory supporting DESIGN_TIME_CONNECTION, configured default connection, or the shared secret-file connection helper, allowing migrations without relying on normal API startup.

**Source:** [backend/Infrastructure/Data/StoreContextFactory.cs](../../backend/Infrastructure/Data/StoreContextFactory.cs) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-081"></a>
## `backend/Infrastructure/Data/StoreContextSeed.cs`

Seeds initial marketplace data through the shared context during startup, including product data read from fixtures. Later data/model changes are shared.

**Source:** [backend/Infrastructure/Data/StoreContextSeed.cs](../../backend/Infrastructure/Data/StoreContextSeed.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-083"></a>
## `backend/Infrastructure/Infrastructure.csproj`

Infrastructure framework/packages/project references and included seed content needed by database/storage/cache implementations.

**Source:** [backend/Infrastructure/Infrastructure.csproj](../../backend/Infrastructure/Infrastructure.csproj) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-086"></a>
## `backend/Infrastructure/Migrations/20260924101131_InitialCreate.Designer.cs`

Generated target-model metadata paired with the early InitialCreate migration; supports EF tooling rather than independent business behavior.

**Source:** [backend/Infrastructure/Migrations/20260924101131_InitialCreate.Designer.cs](../../backend/Infrastructure/Migrations/20260924101131_InitialCreate.Designer.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-087"></a>
## `backend/Infrastructure/Migrations/20260924101131_InitialCreate.cs`

Executable EF migration baseline for the early product model, recorded in the broad October integration history.

**Source:** [backend/Infrastructure/Migrations/20260924101131_InitialCreate.cs](../../backend/Infrastructure/Migrations/20260924101131_InitialCreate.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-090"></a>
## `backend/Infrastructure/Migrations/20261113175002_ProductImages.Designer.cs`

Generated EF target-model companion for the ProductImages migration, preserving the schema state expected by tooling.

**Source:** [backend/Infrastructure/Migrations/20261113175002_ProductImages.Designer.cs](../../backend/Infrastructure/Migrations/20261113175002_ProductImages.Designer.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Generated or derived artifact; credit the model/build/presentation work that produced it rather than manual authorship of every line/byte.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-091"></a>
## `backend/Infrastructure/Migrations/20261113175002_ProductImages.cs`

Executable EF schema/data transition for product image metadata and relationships introduced with the image-management feature.

**Source:** [backend/Infrastructure/Migrations/20261113175002_ProductImages.cs](../../backend/Infrastructure/Migrations/20261113175002_ProductImages.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-092"></a>
## `backend/Infrastructure/Migrations/20261114223300_AddUserAvatar.Designer.cs`

Generated target-model companion for AddUserAvatar, recording the schema after avatar linkage.

**Source:** [backend/Infrastructure/Migrations/20261114223300_AddUserAvatar.Designer.cs](../../backend/Infrastructure/Migrations/20261114223300_AddUserAvatar.Designer.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Generated or derived artifact; credit the model/build/presentation work that produced it rather than manual authorship of every line/byte.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-093"></a>
## `backend/Infrastructure/Migrations/20261114223300_AddUserAvatar.cs`

Executable EF migration adding the user's avatar image link and related database relationship/index changes.

**Source:** [backend/Infrastructure/Migrations/20261114223300_AddUserAvatar.cs](../../backend/Infrastructure/Migrations/20261114223300_AddUserAvatar.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

<a id="file-095"></a>
## `backend/Infrastructure/Migrations/StoreContextModelSnapshot.cs`

Generated latest model baseline used by EF when calculating future migrations. Your commits changed it for earlier product/images; the current snapshot includes later teammates' schema additions.

**Source:** [backend/Infrastructure/Migrations/StoreContextModelSnapshot.cs](../../backend/Infrastructure/Migrations/StoreContextModelSnapshot.cs) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Generated or derived artifact; credit the model/build/presentation work that produced it rather than manual authorship of every line/byte.

**Commit evidence:** [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [9705cd9d](12-evidence-and-timeline.md#commit-9705cd9d) `R`, [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `M`.

<a id="file-096"></a>
## `backend/Infrastructure/Services/ImageService.cs`

Actual validated filesystem image storage implementation: signature/type/size checks, generated keys, async streaming, partial-write cleanup, guarded deletes, and current export reads.

**Source:** [backend/Infrastructure/Services/ImageService.cs](../../backend/Infrastructure/Services/ImageService.cs) · **Deep explanation:** [Uploads](08-uploads-and-file-management.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [e669b3fa](12-evidence-and-timeline.md#commit-e669b3fa) `A`.

