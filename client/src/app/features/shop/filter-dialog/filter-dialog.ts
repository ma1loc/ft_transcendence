import { Component, inject } from "@angular/core";
import { MatDivider } from "@angular/material/divider";
import { MatSelectionList } from "@angular/material/list";
import { ShopService } from "../../../core/services/shop.service";
import { FormsModule } from "@angular/forms";
import { TranslocoPipe } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { Button } from "../../../shared/components/button/button";
import { Checkbox } from "../../../shared/directives/checkbox/checkbox";

@Component({
  imports: [
    MatDivider,
    MatSelectionList,
    FormsModule,
    TranslocoPipe,
    Button,
    Checkbox
],
  selector: "app-filter-dialog",
  styleUrl: "./filter-dialog.css",
  templateUrl: "./filter-dialog.html",
})
export class FilterDialog {
  shopService = inject(ShopService);
  dialogHostService = inject(DialogHostService);

  selectedBrands: string[] = [];
  selectedTypes: string[] = [];

  applyFilter() {
    this.dialogHostService.close();
  }
}
