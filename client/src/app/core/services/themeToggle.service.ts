import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class themeToggle {
  /*
  	>> true = Dark-mod(default)
	>> false = Light-mod
  */
  public themeToggle = signal<boolean>(false);

  /*
	I think here where i will provide the value of the dark mode
	To fitch it during the app lunch
  */

  constructor() {
    if (localStorage.getItem("Theme")) {
      // LocalStorage not empty
      this.themeToggle.set(localStorage.getItem("Theme") === "true");
    } else {
      localStorage.setItem("Theme", this.themeToggle().toString());
    }
    document.documentElement.classList.toggle("dark", this.themeToggle());
  }

  toggle() {
    this.themeToggle.set(!this.themeToggle());
    localStorage.setItem("Theme", this.themeToggle().toString());
    console.log(`Clicked >>> ${this.themeToggle().toString()}`);
    document.documentElement.classList.toggle("dark", this.themeToggle());
  }

  get theme() {
    return this.themeToggle();
  }
}
