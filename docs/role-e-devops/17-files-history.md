# File references — Removed and replaced paths

[Presentation](../ROLE_E_PRESENTATION.md) · [Attribution and timeline](12-evidence-and-timeline.md)

This catalog contains **72 paths** from the selected contribution history. Each path has its own explanation and commit references. `A` = added, `M` = modified, `D` = deleted, `R` = combined merge-resolution evidence. An operation describes the historical diff, not proof of sole original authorship.

The purpose describes the reviewed current file when it exists. Shared files include later team changes. Historical absence does not mean you personally deleted the path: consult the listed operations. Generated/scaffold imports and broad integration work are identified explicitly.

Related catalogs: [Infrastructure](13-files-infrastructure.md), [Backend](14-files-backend.md), [Frontend](15-files-frontend.md), [Documentation](16-files-documentation.md), [History](17-files-history.md).

<a id="file-003"></a>
## `.env.example`

Replaced by separate development and production templates in 23f804e0; the older single template mixed configuration now selected explicitly.

**Current related file:** [.env.development.example](../../.env.development.example).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `M`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `M`, [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`, [6651bc3c](12-evidence-and-timeline.md#commit-6651bc3c) `M`, [2a17d4d6](12-evidence-and-timeline.md#commit-2a17d4d6) `M`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `D`, [615840b0](12-evidence-and-timeline.md#commit-615840b0) `A`, [4dc0ff8f](12-evidence-and-timeline.md#commit-4dc0ff8f) `M`, [aedecbc4](12-evidence-and-timeline.md#commit-aedecbc4) `M`, [649b6e6d](12-evidence-and-timeline.md#commit-649b6e6d) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `M`, [23f804e0](12-evidence-and-timeline.md#commit-23f804e0) `D`.

<a id="file-009"></a>
## `Modules.md`

Earlier root-level module plan removed during documentation organization; current module allocation lives under docs/.

**Current related file:** [docs/Modules.md](../../docs/Modules.md).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [e38514f3](12-evidence-and-timeline.md#commit-e38514f3) `D`.

<a id="file-014"></a>
## `backend/API/API.http`

Earlier manually executable HTTP request scratchpad used during API exploration/testing. It is absent now; historical requests may include local values and should be inspected privately before reuse.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`.

<a id="file-047"></a>
## `backend/Core/Class1.cs`

Empty/default class-library scaffold placeholder removed when real Core/Infrastructure code replaced template content. Its deletion is setup cleanup rather than a delivered feature.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `D`.

<a id="file-067"></a>
## `backend/Infrastructure/AppDbContext.cs`

Earlier database context replaced by the current shared StoreContext layout.

**Current related file:** [backend/Infrastructure/Data/StoreContext.cs](../../backend/Infrastructure/Data/StoreContext.cs).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `D`.

<a id="file-068"></a>
## `backend/Infrastructure/AppDbContextFactory.cs`

Earlier design-time context factory; current factory follows StoreContext in the Data directory.

**Current related file:** [backend/Infrastructure/Data/StoreContextFactory.cs](../../backend/Infrastructure/Data/StoreContextFactory.cs).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `D`.

<a id="file-069"></a>
## `backend/Infrastructure/Class1.cs`

Empty/default class-library scaffold placeholder removed when real Core/Infrastructure code replaced template content. Its deletion is setup cleanup rather than a delivered feature.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `D`.

<a id="file-074"></a>
## `backend/Infrastructure/ContextContext.cs`

Intermediate context path removed during consolidation into the shared StoreContext.

**Current related file:** [backend/Infrastructure/Data/StoreContext.cs](../../backend/Infrastructure/Data/StoreContext.cs).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-076"></a>
## `backend/Infrastructure/Data/OwnerAdminSeed.cs`

Original first-admin bootstrap implementation introduced by 649b6e6d, later replaced by the team-developed API service. Preserve credit for original configuration/seeding work and merge integration.

**Current related file:** [backend/API/Services/AdminAccountSeeder.cs](../../backend/API/Services/AdminAccountSeeder.cs).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [649b6e6d](12-evidence-and-timeline.md#commit-649b6e6d) `A`.

<a id="file-082"></a>
## `backend/Infrastructure/DatabaseConnection.cs`

Earlier location of the secret-backed SQL connection helper; current code groups it under Configuration.

**Current related file:** [backend/Infrastructure/Configuration/DatabaseConnection.cs](../../backend/Infrastructure/Configuration/DatabaseConnection.cs).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-084"></a>
## `backend/Infrastructure/Migrations/20260922115341_InitialCreate.Designer.cs`

Earlier EF migration baseline/target-model metadata removed or superseded during context/model consolidation. Do not run removed migration code as a current operating procedure; use the delivered migration chain.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Generated or derived artifact; credit the model/build/presentation work that produced it rather than manual authorship of every line/byte.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-085"></a>
## `backend/Infrastructure/Migrations/20260922115341_InitialCreate.cs`

Earlier EF migration baseline/target-model metadata removed or superseded during context/model consolidation. Do not run removed migration code as a current operating procedure; use the delivered migration chain.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-088"></a>
## `backend/Infrastructure/Migrations/20261016170856_Auto_20261016170852.Designer.cs`

Earlier EF migration baseline/target-model metadata removed or superseded during context/model consolidation. Do not run removed migration code as a current operating procedure; use the delivered migration chain.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Generated or derived artifact; credit the model/build/presentation work that produced it rather than manual authorship of every line/byte.

**Commit evidence:** [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-089"></a>
## `backend/Infrastructure/Migrations/20261016170856_Auto_20261016170852.cs`

Earlier EF migration baseline/target-model metadata removed or superseded during context/model consolidation. Do not run removed migration code as a current operating procedure; use the delivered migration chain.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-094"></a>
## `backend/Infrastructure/Migrations/AppDbContextModelSnapshot.cs`

Generated snapshot for an earlier context name; superseded by the current StoreContext model snapshot.

**Current related file:** [backend/Infrastructure/Migrations/StoreContextModelSnapshot.cs](../../backend/Infrastructure/Migrations/StoreContextModelSnapshot.cs).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Generated or derived artifact; credit the model/build/presentation work that produced it rather than manual authorship of every line/byte.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `D`.

<a id="file-097"></a>
## `backend/Infrastructure/StoreContextFactory.cs`

Intermediate factory location replaced by the Data-directory factory.

**Current related file:** [backend/Infrastructure/Data/StoreContextFactory.cs](../../backend/Infrastructure/Data/StoreContextFactory.cs).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [486bbf96](12-evidence-and-timeline.md#commit-486bbf96) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-098"></a>
## `backend/ef-update/Dockerfile`

Separate migration image definition removed when EF tooling became the efupdate target of the shared API Dockerfile.

**Current related file:** [backend/API/Dockerfile](../../backend/API/Dockerfile).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `D`.

<a id="file-100"></a>
## `client/.editorconfig`

Editor whitespace/format conventions imported with the Angular scaffold; no longer present in the delivered tree.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-102"></a>
## `client/.prettierrc`

Earlier local Prettier formatting configuration imported with the frontend scaffold; absent from the reviewed tree.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-103"></a>
## `client/.vscode/extensions.json`

Imported editor scaffold configuration for extensions. It is absent from the current tree; the selected E history records its addition, not necessarily the later deletion.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-104"></a>
## `client/.vscode/launch.json`

Imported editor scaffold configuration for launch. It is absent from the current tree; the selected E history records its addition, not necessarily the later deletion.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-105"></a>
## `client/.vscode/tasks.json`

Imported editor scaffold configuration for tasks. It is absent from the current tree; the selected E history records its addition, not necessarily the later deletion.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-110"></a>
## `client/certs/.gitkeep`

Empty scaffold marker preserving an earlier client certificate directory. Current gateway TLS files are mounted from host secrets/certs instead.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](04-https-and-networking.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-113"></a>
## `client/public/favicon.ico`

Earlier scaffold favicon; the current HTML references the project PNG favicon.

**Current related file:** [client/src/index.html](../../client/src/index.html).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-117"></a>
## `client/public/icons/google_Logo.ico`

Historical frontend branding/icon asset at client/public/icons/google_Logo.ico. Broad UI reorganization records addition/removal or relocation here; the current app uses its delivered icon/logo components and assets.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-118"></a>
## `client/public/images/souqcraft-logo-dark.svg`

Historical frontend branding/icon asset at client/public/images/souqcraft-logo-dark.svg. Broad UI reorganization records addition/removal or relocation here; the current app uses its delivered icon/logo components and assets.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-119"></a>
## `client/public/images/souqcraft-logo-light.svg`

Historical frontend branding/icon asset at client/public/images/souqcraft-logo-light.svg. Broad UI reorganization records addition/removal or relocation here; the current app uses its delivered icon/logo components and assets.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-120"></a>
## `client/public/logo/souqcraft-logo-dark.svg`

Historical frontend branding/icon asset at client/public/logo/souqcraft-logo-dark.svg. Broad UI reorganization records addition/removal or relocation here; the current app uses its delivered icon/logo components and assets.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-121"></a>
## `client/public/logo/souqcraft-logo-light.svg`

Historical frontend branding/icon asset at client/public/logo/souqcraft-logo-light.svg. Broad UI reorganization records addition/removal or relocation here; the current app uses its delivered icon/logo components and assets.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-125"></a>
## `client/src/app/app.scss`

Earlier root-component Sass file from the Angular scaffold; current shell/global styling was reorganized.

**Current related file:** [client/src/styles.css](../../client/src/styles.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-131"></a>
## `client/src/app/features/account/login/login.component.css`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/account/auth.css](../../client/src/app/features/account/auth.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-132"></a>
## `client/src/app/features/account/login/login.component.html`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/account/login/login.html](../../client/src/app/features/account/login/login.html).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-133"></a>
## `client/src/app/features/account/login/login.component.ts`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/account/login/login.ts](../../client/src/app/features/account/login/login.ts).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-134"></a>
## `client/src/app/features/account/login/login.css`

Earlier dedicated login stylesheet; current account screens use shared authentication styling. Historical path is preserved here without attributing its removal to E unless a deletion is recorded.

**Current related file:** [client/src/app/features/account/auth.css](../../client/src/app/features/account/auth.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-137"></a>
## `client/src/app/features/account/register/register.component.css`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/account/register/register.css](../../client/src/app/features/account/register/register.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-138"></a>
## `client/src/app/features/account/register/register.component.html`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/account/register/register.html](../../client/src/app/features/account/register/register.html).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-139"></a>
## `client/src/app/features/account/register/register.component.ts`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/account/register/register.ts](../../client/src/app/features/account/register/register.ts).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-146"></a>
## `client/src/app/features/shop/product-item/product-item.component.css`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/shop/product-item/product-item.css](../../client/src/app/features/shop/product-item/product-item.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-147"></a>
## `client/src/app/features/shop/product-item/product-item.component.html`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/shop/product-item/product-item.html](../../client/src/app/features/shop/product-item/product-item.html).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-148"></a>
## `client/src/app/features/shop/product-item/product-item.component.ts`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/shop/product-item/product-item.ts](../../client/src/app/features/shop/product-item/product-item.ts).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-152"></a>
## `client/src/app/features/shop/shop.component.css`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/shop/shop.css](../../client/src/app/features/shop/shop.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-153"></a>
## `client/src/app/features/shop/shop.component.html`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/shop/shop.html](../../client/src/app/features/shop/shop.html).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-154"></a>
## `client/src/app/features/shop/shop.component.ts`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/features/shop/shop.ts](../../client/src/app/features/shop/shop.ts).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-158"></a>
## `client/src/app/layout/footer/footer.component.css`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/layout/footer/footer.css](../../client/src/app/layout/footer/footer.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-159"></a>
## `client/src/app/layout/footer/footer.component.html`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/layout/footer/footer.html](../../client/src/app/layout/footer/footer.html).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-160"></a>
## `client/src/app/layout/footer/footer.component.ts`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/layout/footer/footer.ts](../../client/src/app/layout/footer/footer.ts).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-164"></a>
## `client/src/app/layout/header/header.component.css`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/layout/header/header.css](../../client/src/app/layout/header/header.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-165"></a>
## `client/src/app/layout/header/header.component.html`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/layout/header/header.html](../../client/src/app/layout/header/header.html).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-166"></a>
## `client/src/app/layout/header/header.component.ts`

Earlier Angular component filename from the pre-reorganization UI. Your broad integration commit deletes this path; its current component counterpart uses the shorter filename convention.

**Current related file:** [client/src/app/layout/header/header.ts](../../client/src/app/layout/header/header.ts).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-175"></a>
## `client/src/material-theme.scss`

Earlier Angular Material theme styling modified during broad UI integration; absent from the current CSS/Tailwind presentation structure.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-177"></a>
## `client/src/styles.scss`

Earlier Sass global stylesheet from the scaffold; current Tailwind/theme styles use CSS.

**Current related file:** [client/src/styles.css](../../client/src/styles.css).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-181"></a>
## `client/tsconfig.spec.json`

Earlier Angular scaffold test-compilation configuration. Its historical addition does not prove a current frontend test suite or passing test run.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-186"></a>
## `docs/DEVOPS_MICROSERVICES_BACKEND_REPORT.md`

Earlier report path used a misleading architecture name; the replacement explains the actual single layered backend.

**Current related file:** [docs/DEVOPS_BACKEND_REPORT.md](../../docs/DEVOPS_BACKEND_REPORT.md).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `D`.

<a id="file-212"></a>
## `gen-secrete.sh`

Earlier misspelled secret-generator path removed during initial setup cleanup; superseded by the later provisioning flow.

**Current related file:** [scripts/infisical-core-secrets.sh](../../scripts/infisical-core-secrets.sh).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `D`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `D`.

<a id="file-213"></a>
## `gen-secrets.sh`

Earlier host secret/certificate generator; current provisioning fetches existing validated values from Infisical rather than regenerating production material.

**Current related file:** [scripts/infisical-core-secrets.sh](../../scripts/infisical-core-secrets.sh).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [3a1e8b2e](12-evidence-and-timeline.md#commit-3a1e8b2e) `A`, [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `M`, [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `M`, [20795414](12-evidence-and-timeline.md#commit-20795414) `M`, [c4bfb7a7](12-evidence-and-timeline.md#commit-c4bfb7a7) `M`, [649b6e6d](12-evidence-and-timeline.md#commit-649b6e6d) `M`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `D`.

<a id="file-218"></a>
## `package-lock.json`

Earlier root-level generated npm lockfile recorded by broad integration. The active frontend dependency manifest/lockfile live under client/.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Generated or derived artifact; credit the model/build/presentation work that produced it rather than manual authorship of every line/byte.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-235"></a>
## `project_folder_structure.md`

Earlier root-level structure guide removed during documentation organization.

**Current related file:** [docs/project_folder_structure.md](../../docs/project_folder_structure.md).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [7d913d55](12-evidence-and-timeline.md#commit-7d913d55) `A`, [e38514f3](12-evidence-and-timeline.md#commit-e38514f3) `D`.

<a id="file-236"></a>
## `request.http`

Earlier manually executable HTTP request scratchpad used during API exploration/testing. It is absent now; historical requests may include local values and should be inspected privately before reuse.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [64f96453](12-evidence-and-timeline.md#commit-64f96453) `M`, [cc826d6f](12-evidence-and-timeline.md#commit-cc826d6f) `M`.

<a id="file-240"></a>
## `scripts/configure-stripe.sh`

Earlier local Stripe configuration helper removed when test credentials moved to the Infisical generation publisher.

**Current related file:** [scripts/infisical-stripe.sh](../../scripts/infisical-stripe.sh).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](05-secrets-and-identity.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [12fbc2d9](12-evidence-and-timeline.md#commit-12fbc2d9) `A`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`, [1d0212d3](12-evidence-and-timeline.md#commit-1d0212d3) `D`.

<a id="file-248"></a>
## `scripts/test-health-status.sh`

Earlier standalone health regression script added in a8dae1de and deleted in 2f32925f, including removal from CI. The endpoints remain implemented, but this script is not currently runnable.

**Current related file:** [docs/health-checks-and-status.md](../../docs/health-checks-and-status.md).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](10-health-and-status.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [a8dae1de](12-evidence-and-timeline.md#commit-a8dae1de) `A`, [2f32925f](12-evidence-and-timeline.md#commit-2f32925f) `D`.

<a id="file-252"></a>
## `sqlServer/backup-entrypoint.sh`

Earlier SQL-directory scheduler path; active backup scripts are now copied from scripts/ by the SQL Dockerfile.

**Current related file:** [scripts/backup-entrypoint.sh](../../scripts/backup-entrypoint.sh).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [2a17d4d6](12-evidence-and-timeline.md#commit-2a17d4d6) `A`, [615840b0](12-evidence-and-timeline.md#commit-615840b0) `D`.

<a id="file-253"></a>
## `sqlServer/backup.sh`

Earlier SQL-directory backup implementation; active command now lives under scripts/.

**Current related file:** [scripts/backup.sh](../../scripts/backup.sh).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [2a17d4d6](12-evidence-and-timeline.md#commit-2a17d4d6) `A`, [615840b0](12-evidence-and-timeline.md#commit-615840b0) `D`.

<a id="file-255"></a>
## `sqlServer/restore.sh`

Earlier SQL-directory restore helper; active restore command now lives under scripts/.

**Current related file:** [scripts/restore.sh](../../scripts/restore.sh).

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](09-backups-and-recovery.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [a41358a4](12-evidence-and-timeline.md#commit-a41358a4) `A`, [741d39dc](12-evidence-and-timeline.md#commit-741d39dc) `M`, [615840b0](12-evidence-and-timeline.md#commit-615840b0) `D`.

<a id="file-256"></a>
## `test/Controllers/WeatherForecastController.cs`

Temporary ASP.NET WeatherForecast scaffold file (WeatherForecastController.cs) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-257"></a>
## `test/Program.cs`

Temporary ASP.NET WeatherForecast scaffold file (Program.cs) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-258"></a>
## `test/Properties/launchSettings.json`

Temporary ASP.NET WeatherForecast scaffold file (launchSettings.json) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-259"></a>
## `test/WeatherForecast.cs`

Temporary ASP.NET WeatherForecast scaffold file (WeatherForecast.cs) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-260"></a>
## `test/appsettings.Development.json`

Temporary ASP.NET WeatherForecast scaffold file (appsettings.Development.json) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-261"></a>
## `test/appsettings.json`

Temporary ASP.NET WeatherForecast scaffold file (appsettings.json) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-262"></a>
## `test/test.csproj`

Temporary ASP.NET WeatherForecast scaffold file (test.csproj) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-263"></a>
## `test/test.http`

Temporary ASP.NET WeatherForecast scaffold file (test.http) introduced while exploring the backend and removed in the broad October cleanup. This was a sample app, not an automated marketplace test suite.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](11-application-integration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [c63cc1f4](12-evidence-and-timeline.md#commit-c63cc1f4) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `D`.

<a id="file-264"></a>
## `testingFile(DeleteMe)`

Temporary file used to exercise PR creation/update, then removed by 5c9c6f71. It demonstrates workflow experimentation and is not a marketplace feature.

**Historical lookup:** use the commits below with the [Git inspection commands](12-evidence-and-timeline.md#read-the-evidence-for-one-file). **Deep explanation:** [Related technical chapter](06-ci-and-collaboration.md).

**Contribution:** Recorded implementation/configuration/documentation changes; the current shared file can contain later teammate work.

**Commit evidence:** [572edfe3](12-evidence-and-timeline.md#commit-572edfe3) `M`, [5c9c6f71](12-evidence-and-timeline.md#commit-5c9c6f71) `D`, [7b9f26a5](12-evidence-and-timeline.md#commit-7b9f26a5) `A`.

