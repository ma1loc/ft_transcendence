import { Component, computed, inject, signal } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";

// The API takes one ZIP file of 100 MB at most
const ZIP_SIZE_MAX = 100 * 1024 * 1024;

@Component({
  selector: "app-import-products-dialog",
  imports: [TranslocoPipe, Button, Icon],
  templateUrl: "./import-products-dialog.html",
  styleUrl: "./import-products-dialog.css",
})
export class ImportProductsDialog {
  protected dialogHost = inject(DialogHostService);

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

  // Import works only with a good file
  canImport = computed(() => this.file() !== null && this.fileError() === null);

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
    // Empty again: the same file can be picked again
    input.value = "";
  }

  close() {
    this.dialogHost.close();
  }
}
