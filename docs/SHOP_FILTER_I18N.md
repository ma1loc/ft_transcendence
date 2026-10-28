# Shop Filter Bar: Translation Guide (en / fr / ar)

This guide makes the shop filter bar follow the selected language: the **Filters** and **Sort** buttons, the sort menu, the filter dialog and the paginator.

**`language.service.ts` stays as it is.** It already does everything this needs:

- `changeLang(lang)` calls `TranslocoService.setActiveLang(lang)`, and `reRenderOnLangChange: true` in `app.config.ts` re-renders every `transloco` pipe.
- It sets `document.documentElement.dir` to `rtl` for Arabic.
- The header already calls it from the language menu.

The filter bar still shows English because its text is hard-coded. The fix uses the same pattern as `login.html` and `product-item.html`: put the keys in `public/i18n/*.json` and use `{{ 'key' | transloco }}` in the templates.

---

## 1. Add the keys to the three JSON files

Add these keys to the existing `"shop"` object (keep `addToCart`). Then add a new top-level `"paginator"` object.

### `client/public/i18n/en.json`

```json
"shop": {
  "addToCart": "Add to cart",
  "filters": "Filters",
  "sort": "Sort",
  "brand": "Brand",
  "types": "Types",
  "applyFilter": "Apply Filter",
  "sortOptions": {
    "alphabetical": "Alphabetical",
    "priceAsc": "Price: Low-High",
    "priceDesc": "Price: High-Low"
  }
},
"paginator": {
  "itemsPerPage": "Items per page:",
  "firstPage": "First page",
  "previousPage": "Previous page",
  "nextPage": "Next page",
  "lastPage": "Last page",
  "range": "{{start}} – {{end}} of {{length}}"
},
```

### `client/public/i18n/fr.json`

```json
"shop": {
  "addToCart": "Ajouter au panier",
  "filters": "Filtres",
  "sort": "Trier",
  "brand": "Marque",
  "types": "Types",
  "applyFilter": "Appliquer les filtres",
  "sortOptions": {
    "alphabetical": "Ordre alphabétique",
    "priceAsc": "Prix : croissant",
    "priceDesc": "Prix : décroissant"
  }
},
"paginator": {
  "itemsPerPage": "Éléments par page :",
  "firstPage": "Première page",
  "previousPage": "Page précédente",
  "nextPage": "Page suivante",
  "lastPage": "Dernière page",
  "range": "{{start}} – {{end}} sur {{length}}"
},
```

### `client/public/i18n/ar.json`

```json
"shop": {
  "addToCart": "أضف إلى السلة",
  "filters": "التصفية",
  "sort": "ترتيب",
  "brand": "العلامة التجارية",
  "types": "الأنواع",
  "applyFilter": "تطبيق التصفية",
  "sortOptions": {
    "alphabetical": "أبجديًا",
    "priceAsc": "السعر: من الأقل إلى الأعلى",
    "priceDesc": "السعر: من الأعلى إلى الأقل"
  }
},
"paginator": {
  "itemsPerPage": "عدد العناصر في الصفحة:",
  "firstPage": "الصفحة الأولى",
  "previousPage": "الصفحة السابقة",
  "nextPage": "الصفحة التالية",
  "lastPage": "الصفحة الأخيرة",
  "range": "{{start}} – {{end}} من {{length}}"
},
```

> All three files must have the **same keys**. A missing key renders as the raw key text (for example `shop.sort`) and logs a warning in dev mode.

---

## 2. Shop page: buttons and sort menu

### `client/src/app/features/shop/shop.ts`

1. Import the pipe and add it to `imports`:

```ts
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  imports: [
    ProductItem,
    MatIcon,
    MatAnchor,
    MatMenuTrigger,
    MatMenu,
    MatSelectionList,
    MatListOption,
    MatPaginator,
    TranslocoPipe,
  ],
  ...
})
```

2. In `sortOptions`, replace the English text with translation **keys**. Leave `value` unchanged, because the API uses it:

```ts
sortOptions = [
  { name: 'shop.sortOptions.alphabetical', value: 'name' },
  { name: 'shop.sortOptions.priceAsc', value: 'priceAsc' },
  { name: 'shop.sortOptions.priceDesc', value: 'priceDesc' },
];
```

### `client/src/app/features/shop/shop.html`

```html
<button mat-stroked-button (click)="openFiltersDialog()">
	<mat-icon>filter_list</mat-icon>
	{{ 'shop.filters' | transloco }}
</button>

<button mat-stroked-button [matMenuTriggerFor]="sortMenu">
	<mat-icon>swap_vert</mat-icon>
	{{ 'shop.sort' | transloco }}
</button>
```

In the sort menu:

```html
<mat-list-option [value]="sort.value" [selected]="shopParams.sort === sort.value">
	{{ sort.name | transloco }}
</mat-list-option>
```

---

## 3. Filter dialog

`FilterDialog` is a separate standalone component, so it **does not inherit** imports from `Shop`. It needs its own `TranslocoPipe` import, or the template won't compile.

### `client/src/app/features/shop/filter-dialog/filter-dialog.ts`

```ts
import { TranslocoPipe } from "@jsverse/transloco";

@Component({
  imports: [MatDivider, MatAnchor, MatSelectionList, MatListOption, FormsModule, TranslocoPipe],
  ...
})
```

### `client/src/app/features/shop/filter-dialog/filter-dialog.html`

```html
<h3>{{ 'shop.filters' | transloco }}</h3>
...
<h4>{{ 'shop.brand' | transloco }}</h4>
...
<h4>{{ 'shop.types' | transloco }}</h4>
...
<button mat-flat-button (click)="applyFilter()">{{ 'shop.applyFilter' | transloco }}</button>
```

The brand and type names (`{{brand}}`, `{{type}}`) come from the API. They are data, not UI text, so leave them as they are.

### Make the dialog open RTL in Arabic

`languageService` sets `<html dir="rtl">`, but Angular Material dialogs **do not pick that up after the app has started**. The CDK `Directionality` service reads `<html dir>` once at startup. When the user switches to Arabic from the header while the app is running, the dialog still opens LTR until the page is reloaded.

Fix this where the dialog opens, by passing the current direction. This reads the value `languageService` already set, so the service stays unchanged.

In `shop.ts` → `openFiltersDialog()`:

```ts
const dialogRef = this.dialogService.open(FilterDialog, {
  minWidth: '500px',
  direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
  data: {
    selectedBrands: this.shopParams.brands,
    selectedTypes: this.shopParams.types
  }
})
```

---

## 4. Paginator ("Items per page", "1 – 10 of 50")

`<mat-paginator>` text comes from Angular Material's `MatPaginatorIntl` service, which is English only. The `transloco` pipe can't reach that text. Replace the service with one that reads from Transloco.

### New file: `client/src/app/core/services/paginator-intl.service.ts`

```ts
import { inject, Injectable } from "@angular/core";
import { MatPaginatorIntl } from "@angular/material/paginator";
import { TranslocoService } from "@jsverse/transloco";

@Injectable()
export class PaginatorIntl extends MatPaginatorIntl {
  private transloco = inject(TranslocoService);

  constructor() {
    super();
    // Emits again every time languageService.changeLang() switches the language
    this.transloco.selectTranslateObject("paginator").subscribe((t) => {
      this.itemsPerPageLabel = t.itemsPerPage;
      this.firstPageLabel = t.firstPage;
      this.previousPageLabel = t.previousPage;
      this.nextPageLabel = t.nextPage;
      this.lastPageLabel = t.lastPage;
      this.changes.next();
    });
  }

  override getRangeLabel = (page: number, pageSize: number, length: number) => {
    const start = length === 0 ? 0 : page * pageSize + 1;
    const end = Math.min((page + 1) * pageSize, length);
    return this.transloco.translate("paginator.range", { start, end, length });
  };
}
```

### Register it in `client/src/app/app.config.ts`

```ts
import { MatPaginatorIntl } from '@angular/material/paginator';
import { PaginatorIntl } from './core/services/paginator-intl.service';

providers: [
  ...
  { provide: MatPaginatorIntl, useClass: PaginatorIntl },
],
```

This only adds a provider. It doesn't touch the Transloco config or `languageService`.

### How it works

**Why the pipe can't be used here.** The paginator's text is in `MatPaginator`'s own template, which is inside `node_modules`. That template reads every label from an object called `_intl`:

```html
{{ _intl.itemsPerPageLabel }}
{{ _intl.getRangeLabel(pageIndex, pageSize, length) }}
<button [matTooltip]="_intl.nextPageLabel" [attr.aria-label]="_intl.nextPageLabel">
```

`_intl` is whatever Angular injects for `MatPaginatorIntl`. We can't add `| transloco` to that template, but we can change what `_intl` is.

**What each label maps to:**

| On screen | `MatPaginatorIntl` member | Translation key |
|---|---|---|
| "Items per page:" | `itemsPerPageLabel` | `paginator.itemsPerPage` |
| "1 – 10 of 50" | `getRangeLabel()` | `paginator.range` |
| First / previous / next / last button tooltips and `aria-label`s | `firstPageLabel`, `previousPageLabel`, `nextPageLabel`, `lastPageLabel` | `paginator.firstPage`, `paginator.previousPage`, `paginator.nextPage`, `paginator.lastPage` |

**The provider swap.** `{ provide: MatPaginatorIntl, useClass: PaginatorIntl }` tells Angular: when anything asks for `MatPaginatorIntl`, create a `PaginatorIntl` instead. `MatPaginator` asks for it, so every paginator in the app gets our class. It's registered in `app.config.ts`, so there is one instance for the whole app. That is also why `@Injectable()` has no `providedIn`: the provider in `app.config.ts` is the only place it's created.

**`extends MatPaginatorIntl`.** The class keeps everything from Material's version, including the `changes` stream, and only replaces the labels.

**The constructor subscription.**

- `selectTranslateObject("paginator")` emits the whole `"paginator"` object from the active language's JSON file, for example `{ itemsPerPage: "Éléments par page :", firstPage: "Première page", ... }`.
- It emits once the file has loaded, and again each time `languageService.changeLang()` switches the language.
- Each emit copies the strings onto the label properties.
- The service lives as long as the app, so the subscription never needs to be unsubscribed.

**`this.changes.next()`.** Changing the label properties alone doesn't update the screen. `MatPaginator` listens to `changes` and calls `markForCheck()` when it emits. Without this line, the paginator keeps the old language until something else re-renders it, such as clicking to the next page.

**`getRangeLabel`.** The "1 – 10 of 50" text depends on the current page, so Material uses a function here instead of a string. It's called every time the paginator renders:

- `page` is zero-based, so the first item on the page is `page * pageSize + 1`.
- `Math.min(..., length)` stops the last page from going past the total. With 45 products and 10 per page, the last page shows "41 – 45 of 45", not "41 – 50 of 45".
- With no products, `start` is `0`, so it shows "0 – 0 of 0".
- `translate("paginator.range", { start, end, length })` fills the `{{start}}`, `{{end}}` and `{{length}}` placeholders in the JSON string. Each language can place the numbers in its own word order.

`translate()` is synchronous and uses the language that's already loaded. That's safe here because the paginator re-renders after `changes.next()`, which only fires once the new language file has loaded.

**Why `getRangeLabel` is an arrow-function property, not a method.** In `MatPaginatorIntl`, `getRangeLabel` is declared as a property that holds a function. TypeScript doesn't allow a subclass to replace a property with a method ("Class 'MatPaginatorIntl' defines instance member property 'getRangeLabel', but extended class 'PaginatorIntl' defines it as instance member function"). Writing it as `override getRangeLabel = (...) => {...}` matches the base class. The arrow function also keeps `this` pointing at the service, so `this.transloco` works when the paginator calls it.

**What happens when the user switches language:**

1. The header calls `languageService.changeLang('fr')`, which calls `TranslocoService.setActiveLang('fr')`.
2. Transloco loads `fr.json` if it hasn't been loaded yet.
3. `selectTranslateObject("paginator")` emits the French `paginator` object.
4. The subscription updates the five labels and calls `changes.next()`.
5. `MatPaginator` marks itself for check and re-renders. "Items per page" and the tooltips show the new strings, and `getRangeLabel()` runs again and returns "1 – 10 sur 50".

---

## 5. Test checklist

Run `ng serve`, open `/shop`, and switch the language from the header **without reloading**:

- [ ] The **Filters** and **Sort** buttons change language.
- [ ] The sort menu options change language, and sorting still works (the `value` is unchanged).
- [ ] The filter dialog title, the **Brand**/**Types** headings and the **Apply Filter** button change language.
- [ ] In Arabic, the dialog opens RTL (headings on the right, button on the left).
- [ ] "Items per page", "1 – 10 of N" and the page-button tooltips change language.
- [ ] Reload the page in each language. It should stay in that language (`languageService` restores it from `localStorage`).
- [ ] No raw keys like `shop.filters` appear on the page. If one does, that key is missing from one of the JSON files.

## Notes

- The sort `mat-menu` has the same startup-only `Directionality` behaviour as the dialog. Its text translates, but in Arabic its position follows the direction from page load until a reload. This is cosmetic only.
- To add a new language later, add its JSON file and add it to `availableLangs` in `app.config.ts`. No component changes are needed.
