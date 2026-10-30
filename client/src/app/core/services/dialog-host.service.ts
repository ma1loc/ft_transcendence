import { Service, signal, Type } from "@angular/core";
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
    console.log(component);
    this.component.set(component);
  }

  close() {
    this.component.set(null);
    
    this.closedSubject.next();
  }
}
