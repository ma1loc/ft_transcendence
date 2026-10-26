import { Injectable, signal } from "@angular/core";

export enum toastTypes {
  Success,
  Info,
  Warning,
  Error,
}

@Injectable({ providedIn: "root" })
export class ToastService {
  private toastType = signal<toastTypes | null>(null);
  private toastToggleStat = signal<boolean>(false);
  private toastMassage = signal<string>("Unknown");

  constructor() {
    this.toastToggleStat.set(false);
  }

  get getToastType(): toastTypes | null {
    return this.toastType();
  }

  get getToastToggleStat() {
    return this.toastToggleStat();
  }

  get getToastMassage() {
    return this.toastMassage();
  }

  toggleToastEvent(): void {
    this.toastToggleStat.set(!this.toastToggleStat());
  }

  exposeToastEvent(toastMsg: string, toastType: toastTypes): void {
    this.toastMassage.set(toastMsg);
    this.toastType.set(toastType);
    this.toastToggleStat.set(true);
    setTimeout(() => {
      this.toastToggleStat.set(false);
    }, 3000);
  }
}
