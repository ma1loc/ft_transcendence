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
  
  private closedSubject = new Subject<void>();
  closed = this.closedSubject.asObservable();

  openDialog(component: any) {
    this.component.set(component);
  }

  close() {
    if (!this.component()) return;

    this.component.set(null);
    this.closedSubject.next();
  }
}
