import { Component, inject } from "@angular/core";
import { MatDivider } from "@angular/material/divider";
import { MatAnchor } from "@angular/material/button";
import { MatSelectionList, MatListOption } from "@angular/material/list";
import { ShopService } from "../../../core/services/shop.service";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { FormsModule } from "@angular/forms";
import { TranslocoPipe } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";

@Component({
  imports: [
    MatDivider, 
    MatAnchor, 
    MatSelectionList, 
    MatListOption, 
    FormsModule,
    TranslocoPipe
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
