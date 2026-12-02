import { Service, signal } from "@angular/core";
import { Subject } from "rxjs";

@Service()
export class DialogHostService {
  // styleOptions
  darkBackground = signal<boolean>(true);
  
  right = signal<number | null>(null);
  bottom = signal<number | null>(null);
  left = signal<number | null>(null)
  top = signal<number | null>(null);
  component = signal<any>(null);
  // true while the dialog is busy: Escape and the backdrop don't close it
  locked = signal(false);
  
  private closedSubject = new Subject<void>();
  closed = this.closedSubject.asObservable();

  openDialog(component: any) {
    this.component.set(component);
  }

  // Escape and the backdrop: close, unless the dialog is busy
  dismiss() {
    if (this.locked()) return;

    this.close();
  }

  close() {
    if (!this.component()) return;

    this.locked.set(false);
    this.component.set(null);
    this.closedSubject.next();
  }
}
