import { inject, Service, signal } from "@angular/core";
import { DialogHostService } from "./dialog-host.service";

@Service()
export class ApiKeysService {
  private dialogHostServ = inject(DialogHostService);

  newKey = signal<string | null>(null);

  constructor() {
    this.dialogHostServ.closed.subscribe(() => {
      this.newKey.set(null);
    });
  }
}
