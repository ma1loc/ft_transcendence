import { Component, computed, inject, signal } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { ShopService } from "../../../core/services/shop.service";
import { Alert } from "../../../shared/components/alert/alert";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";

// The API takes one ZIP file of 100 MB at most
const ZIP_SIZE_MAX = 100 * 1024 * 1024;

@Component({
  selector: "app-import-products-dialog",
  imports: [TranslocoPipe, Button, Icon, Alert],
  templateUrl: "./import-products-dialog.html",
  styleUrl: "./import-products-dialog.css",
})
export class ImportProductsDialog {
  protected dialogHost = inject(DialogHostService);
  private shopService = inject(ShopService);
  private transloco = inject(TranslocoService);

  // The file picked in the file window, or null
  file = signal<File | null>(null);

  // The translation key of the file's error, or null when the file is good
  fileError = computed(() => {
    const file = this.file();
    if (!file) {
      return null;
    }
    if (!file.name.toLowerCase().endsWith(".zip")) {
      return "sellerProfile.notZip";
    }
    if (file.size > ZIP_SIZE_MAX) {
      return "sellerProfile.zipTooLarge";
    }
    return null;
  });

  // true while the file is sent
  importing = signal(false);

  // The text of the last import error, or null
  importError = signal<string | null>(null);

  // Import works only with a good file, and not while it is sent
  canImport = computed(() => this.file() !== null && this.fileError() === null && !this.importing());

  // The size in MB, with one decimal: 4.2
  fileSizeMb = computed(() => {
    const file = this.file();
    if (!file) {
      return "";
    }
    return (file.size / 1024 / 1024).toFixed(1);
  });

  pickFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    // Cancel in the file window: keep the file already chosen
    if (!file) {
      return;
    }
    this.file.set(file);
    this.importError.set(null);
    // Empty again: the same file can be picked again
    input.value = "";
  }

  importProducts() {
    const file = this.file();
    if (!file || !this.canImport()) {
      return;
    }
    this.importing.set(true);
    this.importError.set(null);
    this.dialogHost.locked.set(true);

    this.shopService.importProducts(file).subscribe({
      next: (answer) => {
        this.importing.set(false);
        this.dialogHost.close();
        this.shopService.productsImported.next(answer.importedCount);
      },
      error: (error: HttpErrorResponse) => {
        this.importing.set(false);
        this.dialogHost.locked.set(false);
        this.importError.set(this.errorText(error));
      },
    });
  }

  // 400: the API's sentence, as it comes. Any other error: our own sentence
  private errorText(error: HttpErrorResponse) {
    if (error.status === 400) {
      // The service's errors are JSON with a message; the controller's are plain text
      const message = typeof error.error === "string" ? error.error : error.error?.message;
      if (typeof message === "string" && message.trim()) {
        return message;
      }
    }
    return this.transloco.translate("sellerProfile.importFailed");
  }

  close() {
    this.dialogHost.close();
  }
}
