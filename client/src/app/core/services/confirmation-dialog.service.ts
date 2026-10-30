import { inject, Service, signal } from "@angular/core";
import { DialogRequest } from "../../shared/models/confirmation-dialog.model";
import { DialogHostService } from "./dialog-host.service";
import { ConfirmationDialog } from "../../shared/components/confirmation-dialog/confirmation-dialog";

@Service()
export class ConfirmationDialogService {
  CurrentDialog = signal<DialogRequest | null>(null);
  private onAnswer: ((answer: boolean) => void) | null = null;
  private dialogHostService = inject(DialogHostService);

  open(dialog: DialogRequest, onAnswer: (answer: boolean) => void) {
    if (this.CurrentDialog()) return;

    this.dialogHostService.closed.subscribe(() => {
      this.close(false);
    });
    this.dialogHostService.openDialog(ConfirmationDialog);

    this.onAnswer = onAnswer;
    this.CurrentDialog.set(dialog);
  }

  close(answer: boolean) {
    if (!this.CurrentDialog()) return;

    this.CurrentDialog.set(null);
    if (this.onAnswer) this.onAnswer(answer);
    this.onAnswer = null;

    this.dialogHostService.close();
  }
}
