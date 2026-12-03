import { Component, computed, inject, HostListener } from "@angular/core";
import { DialogHostService } from "../../../core/services/dialog-host.service";
import { NgComponentOutlet } from "@angular/common";

@Component({
  imports: [NgComponentOutlet],
  selector: "app-dialog-host",
  styleUrl: "./dialog-host.css",
  templateUrl: "./dialog-host.html",
  host: {
    "(document:keydown.escape)": "dialogService.dismiss()",
  },
})
export class DialogHost {
  dialogService = inject(DialogHostService);

  @HostListener('window:popstate')
  onPopState() {
    this.dialogService.close();
  }

  isDark = computed(() => {
    if (this.dialogService.darkBackground()) {
      return 'dark-background ';
    }
    return '';
  });

  getRemValue(value: number | null): string | null {
    if (value !== null) {
      return value + 'rem';
    }
    return null;
  }

  right = computed(() => 
    this.getRemValue(this.dialogService.right())
  );

  bottom = computed(() => 
    this.getRemValue(this.dialogService.bottom())
  );

  left = computed(() => 
    this.getRemValue(this.dialogService.left())
  );

  top = computed(() => 
    this.getRemValue(this.dialogService.top())
  );
}
