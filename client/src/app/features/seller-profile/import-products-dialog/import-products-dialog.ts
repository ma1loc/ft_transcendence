import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { Button } from "../../../shared/components/button/button";

@Component({
  selector: "app-import-products-dialog",
  imports: [TranslocoPipe, Button],
  templateUrl: "./import-products-dialog.html",
  styleUrl: "./import-products-dialog.css",
})
export class ImportProductsDialog {
  protected dialogHost = inject(DialogHostService);

  close() {
    this.dialogHost.close();
  }
}
