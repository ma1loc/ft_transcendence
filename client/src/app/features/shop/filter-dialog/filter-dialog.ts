import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TranslocoPipe } from "@jsverse/transloco";
import { ShopService } from "../../../core/services/shop.service";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { Button } from "../../../shared/components/button/button";
import { MultiList } from "../../../shared/components/lists/multi-list/multi-list";
import { MultiOption } from "../../../shared/components/lists/multi-list/multi-option";


@Component({
  imports: [
    FormsModule,
    TranslocoPipe,
    Button,
    MultiList,
    MultiOption
  ],
  selector: "app-filter-dialog",
  styleUrl: "./filter-dialog.css",
  templateUrl: "./filter-dialog.html",
})
export class FilterDialog {
  shopService = inject(ShopService);
  dialogHostService = inject(DialogHostService);

  // Copies: nothing changes in the shop until you click Apply.
  // Bound with [(ngModel)] to the two item lists.
  selectedBrands = [...this.shopService.shopParams().brands];
  selectedTypes = [...this.shopService.shopParams().types];

  // Apply button: the selection becomes the filters (back to page 1),
  // then the dialog closes.
  applyFilter() {
    this.shopService.changeParams({ 
      brands: this.selectedBrands, 
      types: this.selectedTypes 
    });
    this.dialogHostService.close();
  }
}
