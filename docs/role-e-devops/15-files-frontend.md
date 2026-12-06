# File references — Frontend

[Presentation](../ROLE_E_PRESENTATION.md) · [Attribution and timeline](12-evidence-and-timeline.md)

This catalog contains **45 paths** from the selected contribution history. Each path has its own explanation and commit references. `A` = added, `M` = modified, `D` = deleted, `R` = combined merge-resolution evidence. An operation describes the historical diff, not proof of sole original authorship.

The purpose describes the reviewed current file when it exists. Shared files include later team changes. Historical absence does not mean you personally deleted the path: consult the listed operations. Generated/scaffold imports and broad integration work are identified explicitly.

Related catalogs: [Infrastructure](13-files-infrastructure.md), [Backend](14-files-backend.md), [Frontend](15-files-frontend.md), [Documentation](16-files-documentation.md), [History](17-files-history.md).

<a id="file-101"></a>
## `client/.gitignore`

Frontend-specific local/build ignore rules. Changes appear in scaffold and broad integration work.

**Source:** [client/.gitignore](../../client/.gitignore) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-107"></a>
## `client/README.md`

Frontend scaffold/developer instructions imported with client setup; repository-level README supplies the integrated Docker operating flow.

**Source:** [client/README.md](../../client/README.md) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-108"></a>
## `client/angular.json`

Angular workspace/build options, asset configuration, environment handling, and size budgets. Your focused budget commit changes accepted build thresholds rather than reducing bundle bytes.

**Source:** [client/angular.json](../../client/angular.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [ce4f709a](12-evidence-and-timeline.md#commit-ce4f709a) `M`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-111"></a>
## `client/package-lock.json`

Generated dependency-resolution lockfile used by npm ci for repeatable client installation; import evidence does not mean manually writing each dependency record.

**Source:** [client/package-lock.json](../../client/package-lock.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-112"></a>
## `client/package.json`

Frontend scripts, Angular/tool dependencies, and package-manager metadata. The current versions evolved after initial scaffold integration.

**Source:** [client/package.json](../../client/package.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-114"></a>
## `client/public/i18n/ar.json`

Arabic translation strings consumed by Transloco; language service also selects RTL direction. Recorded broad integration does not establish authorship of every current translation.

**Source:** [client/public/i18n/ar.json](../../client/public/i18n/ar.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-115"></a>
## `client/public/i18n/en.json`

English UI translation dictionary; shared keys connect templates and services to translated text.

**Source:** [client/public/i18n/en.json](../../client/public/i18n/en.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-116"></a>
## `client/public/i18n/fr.json`

French UI translation dictionary; current contents include later team features beyond the original integration.

**Source:** [client/public/i18n/fr.json](../../client/public/i18n/fr.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-122"></a>
## `client/src/app/app.config.ts`

Angular provider configuration and application initialization, including router, HTTP, translation, and current shared startup dependencies.

**Source:** [client/src/app/app.config.ts](../../client/src/app/app.config.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-123"></a>
## `client/src/app/app.html`

Application shell places dialog/toast hosts, header, router outlet, and footer under the selected language direction.

**Source:** [client/src/app/app.html](../../client/src/app/app.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-124"></a>
## `client/src/app/app.routes.ts`

Lazy-loaded route table with guest/auth/admin guards and current marketplace/account pages. It confirms there is no implemented /status route in this revision.

**Source:** [client/src/app/app.routes.ts](../../client/src/app/app.routes.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-126"></a>
## `client/src/app/app.ts`

Root Angular component wiring shared app services and shell imports. Current behavior includes team changes beyond initial integration.

**Source:** [client/src/app/app.ts](../../client/src/app/app.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-127"></a>
## `client/src/app/core/services/account.service.ts`

Browser account HTTP/state service for login/register/logout/profile and Google/avatar interactions. It is shared application code recorded in a broad commit.

**Source:** [client/src/app/core/services/account.service.ts](../../client/src/app/core/services/account.service.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-128"></a>
## `client/src/app/core/services/language.service.ts`

Selects/persists application language and updates direction state for Arabic versus LTR languages using Transloco.

**Source:** [client/src/app/core/services/language.service.ts](../../client/src/app/core/services/language.service.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-129"></a>
## `client/src/app/core/services/shop.service.ts`

Product API/query/state integration, including current multipart product operations and shared import/export support. Your recorded changes connect frontend queries to the backend contract.

**Source:** [client/src/app/core/services/shop.service.ts](../../client/src/app/core/services/shop.service.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-130"></a>
## `client/src/app/core/services/theme-toggle.service.ts`

Stores/changes light-dark theme state and updates the presentation preference; imported in broad UI integration.

**Source:** [client/src/app/core/services/theme-toggle.service.ts](../../client/src/app/core/services/theme-toggle.service.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-135"></a>
## `client/src/app/features/account/login/login.html`

Current component login form fields, validation messages, and actions. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/account/login/login.html](../../client/src/app/features/account/login/login.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-136"></a>
## `client/src/app/features/account/login/login.ts`

Current component login form, password submission, and return navigation. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/account/login/login.ts](../../client/src/app/features/account/login/login.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-140"></a>
## `client/src/app/features/account/register/register.css`

Current component registration layout and password-rule styling. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/account/register/register.css](../../client/src/app/features/account/register/register.css) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-141"></a>
## `client/src/app/features/account/register/register.html`

Current component registration inputs, password rules, external-sign-in action, and feedback. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/account/register/register.html](../../client/src/app/features/account/register/register.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-142"></a>
## `client/src/app/features/account/register/register.ts`

Current component registration form validation/submission, password rules, and navigation. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/account/register/register.ts](../../client/src/app/features/account/register/register.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-143"></a>
## `client/src/app/features/shop/filter-dialog/filter-dialog.css`

Current component bounded dialog layout, scrollable filter body, and control spacing. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/filter-dialog/filter-dialog.css](../../client/src/app/features/shop/filter-dialog/filter-dialog.css) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-144"></a>
## `client/src/app/features/shop/filter-dialog/filter-dialog.html`

Current component filter controls, result/count feedback, and apply/reset actions. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/filter-dialog/filter-dialog.html](../../client/src/app/features/shop/filter-dialog/filter-dialog.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-145"></a>
## `client/src/app/features/shop/filter-dialog/filter-dialog.ts`

Current component selected brand/type state, search/filter counts, apply/reset/close interactions. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/filter-dialog/filter-dialog.ts](../../client/src/app/features/shop/filter-dialog/filter-dialog.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-149"></a>
## `client/src/app/features/shop/product-item/product-item.css`

Current component product-card sizing, hover behavior, image area, and content layout. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/product-item/product-item.css](../../client/src/app/features/shop/product-item/product-item.css) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-150"></a>
## `client/src/app/features/shop/product-item/product-item.html`

Current component product image/details, product links, and cart actions. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/product-item/product-item.html](../../client/src/app/features/shop/product-item/product-item.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-151"></a>
## `client/src/app/features/shop/product-item/product-item.ts`

Current component product-card inputs, navigation, ownership/cart state, and add-to-cart actions. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/product-item/product-item.ts](../../client/src/app/features/shop/product-item/product-item.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-155"></a>
## `client/src/app/features/shop/shop.css`

Current component responsive shop toolbar, product grid, and result/control spacing. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/shop.css](../../client/src/app/features/shop/shop.css) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-156"></a>
## `client/src/app/features/shop/shop.html`

Current component shop toolbar, product grid, active filters, loading/error/empty states, and pagination. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/shop.html](../../client/src/app/features/shop/shop.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-157"></a>
## `client/src/app/features/shop/shop.ts`

Current component product query/filter/sort/page state, loading/error handling, and shared live reload integration. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/features/shop/shop.ts](../../client/src/app/features/shop/shop.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-161"></a>
## `client/src/app/layout/footer/footer.css`

Current component responsive footer columns, borders, text, and spacing. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/layout/footer/footer.css](../../client/src/app/layout/footer/footer.css) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-162"></a>
## `client/src/app/layout/footer/footer.html`

Current component footer branding, navigation groups, and legal/account links. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/layout/footer/footer.html](../../client/src/app/layout/footer/footer.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-163"></a>
## `client/src/app/layout/footer/footer.ts`

Current component footer component dependencies and current account-aware navigation state. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/layout/footer/footer.ts](../../client/src/app/layout/footer/footer.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-167"></a>
## `client/src/app/layout/header/header.css`

Current component sticky header layout, progress bar, responsive controls, and navigation styling. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/layout/header/header.css](../../client/src/app/layout/header/header.css) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-168"></a>
## `client/src/app/layout/header/header.html`

Current component header branding, navigation, account/cart/notification controls, and progress feedback. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/layout/header/header.html](../../client/src/app/layout/header/header.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-169"></a>
## `client/src/app/layout/header/header.ts`

Current component navigation services, theme/language controls, account/cart status, and mobile-menu interactions. Recorded in broad frontend integration; later team changes mean the current file is not solely attributable to that commit.

**Source:** [client/src/app/layout/header/header.ts](../../client/src/app/layout/header/header.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-170"></a>
## `client/src/app/shared/models/user.ts`

Browser user/address/profile type definitions used to represent account API data. Current fields include later shared account features.

**Source:** [client/src/app/shared/models/user.ts](../../client/src/app/shared/models/user.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`.

<a id="file-171"></a>
## `client/src/environments/environment.development.ts`

Development browser build configuration and API base URL. Your Infisical change keeps Google credentials server-side rather than in frontend environment values.

**Source:** [client/src/environments/environment.development.ts](../../client/src/environments/environment.development.ts) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`.

<a id="file-172"></a>
## `client/src/environments/environment.ts`

Production browser build configuration and same-origin API settings. Frontend environment values are public build output, not a secure credential store.

**Source:** [client/src/environments/environment.ts](../../client/src/environments/environment.ts) · **Deep explanation:** [Secrets](05-secrets-and-identity.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `A`, [61eb421f](12-evidence-and-timeline.md#commit-61eb421f) `M`.

<a id="file-173"></a>
## `client/src/index.html`

Browser document entry point: title, base href, viewport, font/resource hints, and current favicon reference.

**Source:** [client/src/index.html](../../client/src/index.html) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-174"></a>
## `client/src/main.ts`

Bootstraps the standalone Angular application with its root component and provider configuration.

**Source:** [client/src/main.ts](../../client/src/main.ts) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-176"></a>
## `client/src/styles.css`

Global Tailwind import, design/theme variables, dark-mode variant, and shared UI rules, evolved through the team's frontend work.

**Source:** [client/src/styles.css](../../client/src/styles.css) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-178"></a>
## `client/tailwind.config.js`

Legacy/compatibility Tailwind configuration path retained by the project; the current file is empty and global styling uses the CSS/Tailwind setup.

**Source:** [client/tailwind.config.js](../../client/tailwind.config.js) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

<a id="file-179"></a>
## `client/tsconfig.app.json`

Application TypeScript compilation settings extending the workspace base; distinguishes app compilation inputs from earlier test scaffolding.

**Source:** [client/tsconfig.app.json](../../client/tsconfig.app.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`.

<a id="file-180"></a>
## `client/tsconfig.json`

Shared TypeScript/Angular compiler and path settings used by frontend builds. Current settings reflect later team/toolchain changes.

**Source:** [client/tsconfig.json](../../client/tsconfig.json) · **Deep explanation:** [Application integration](11-application-integration.md).

**Contribution:** Scaffold/shared integration evidence; inspect focused diffs and later team history before attributing current lines.

**Commit evidence:** [9e14acb3](12-evidence-and-timeline.md#commit-9e14acb3) `A`, [6893d17e](12-evidence-and-timeline.md#commit-6893d17e) `M`.

