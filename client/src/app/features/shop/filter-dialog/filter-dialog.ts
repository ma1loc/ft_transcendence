import { Component, computed, inject, signal } from "@angular/core";
import { takeUntilDestroyed, toObservable } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";
import { TranslocoPipe } from "@jsverse/transloco";
import { catchError, debounceTime, of, skip, switchMap } from "rxjs";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { ShopService } from "../../../core/services/shop.service";
import { Button } from "../../../shared/components/button/button";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { Icon } from "../../../shared/components/icon/icon";
import { MultiList } from "../../../shared/components/lists/multi-list/multi-list";
import { MultiOption } from "../../../shared/components/lists/multi-list/multi-option";

@Component({
  imports: [FormsModule, TranslocoPipe, Button, IconButton, Icon, MultiList, MultiOption],
  selector: "app-filter-dialog",
  styleUrl: "./filter-dialog.css",
  templateUrl: "./filter-dialog.html",
})
export class FilterDialog {
  shopService = inject(ShopService);
  private dialogHostService = inject(DialogHostService);

  // The ticks of the dialog. Nothing changes in the shop until "Show products";
  // ×, Esc or a click outside close the dialog and drop them
  selectedTypes = signal(this.shopService.shopParams().types);
  selectedBrands = signal(this.shopService.shopParams().brands);

  // Every brand, A to Z: the API sends them in no order
  brands = computed(() => [...this.shopService.brands()].sort((a, b) => a.localeCompare(b)));

  // How many products the ticks find. At the start the ticks are the shop's
  // filters, so it is the shop's count. null = unknown: the shop is still
  // loading or failed, or a count failed
  count = signal<number | null>(
    this.shopService.loading() || this.shopService.error() ? null : this.shopService.productsCount(),
  );

  constructor() {
    const selection = computed(() => ({ types: this.selectedTypes(), brands: this.selectedBrands() }));

    toObservable(selection)
      .pipe(
        // The first value is the shop's filters: no request when count has their number
        skip(this.count() === null ? 0 : 1),
        // Wait until the ticks stop for 100ms: quick ticks send one request, not one each
        debounceTime(100),
        // A new count cancels the one still loading. An error gives null
        switchMap((change) =>
          this.shopService
            .countProducts(this.shopService.withChange(change))
            .pipe(catchError(() => of(null))),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((count) => this.count.set(count));
  }

  // Unticks everything in the dialog. The shop changes only with "Show products"
  clearAll() {
    this.selectedTypes.set([]);
    this.selectedBrands.set([]);
  }

  // "Show products": the ticks become the filters (back to page 1)
  apply() {
    this.shopService.changeParams({ types: this.selectedTypes(), brands: this.selectedBrands() });
    this.dialogHostService.close();
  }

  close() {
    this.dialogHostService.close();
  }
}