import { Service, signal } from "@angular/core";
import { DialogRequest } from "../../shared/models/confirmation-dialog.model";

@Service()
export class ConfirmationDialogService {
  CurrentDialog = signal<DialogRequest | null>(null);
  private onAnswer: ((answer: boolean) => void) | null = null;

  open(dialog: DialogRequest, onAnswer: (answer: boolean) => void) {
    if (this.CurrentDialog()) return;

    this.onAnswer = onAnswer;
    this.CurrentDialog.set(dialog);
  }

  close(answer: boolean) {
    if (!this.CurrentDialog()) return;

    this.CurrentDialog.set(null);
    if (this.onAnswer) this.onAnswer(answer);
	this.onAnswer = null;

  }
}
