import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class themeToggle {
  /*
  	>> true = Dark-mod(default)
	>> false = Light-mod
  */
  public themeToggle = signal<boolean>(false);
}
