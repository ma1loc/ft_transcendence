import { Component, inject } from "@angular/core";
import { MatDivider } from "@angular/material/divider";
import { MatAnchor } from "@angular/material/button";
import { MatSelectionList, MatListOption } from "@angular/material/list";
import { ShopService } from "../../../core/services/shop.service";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { FormsModule } from "@angular/forms";
import { TranslocoPipe } from "@jsverse/transloco";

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

  private dialogRef = inject(MatDialogRef<FilterDialog>);
  data = inject(MAT_DIALOG_DATA);

  selectedBrands = this.data.selectedBrands;
  selectedTypes = this.data.selectedTypes;

  applyFilter() {
    this.dialogRef.close({
      selectedBrands: this.selectedBrands,
      selectedTypes: this.selectedTypes
    })
    console.log("hello from class FilterDialog");
    console.log(this.selectedBrands, this.selectedTypes);
  }
}
