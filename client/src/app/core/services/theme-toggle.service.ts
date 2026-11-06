import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class ThemeToggleService {
  public themeToggle = signal<boolean>(false);

  constructor() {
    if (localStorage.getItem("Theme")) {
      // LocalStorage not empty
      this.themeToggle.set(localStorage.getItem("Theme") === "true");
    } else {
      localStorage.setItem("Theme", this.themeToggle().toString());
    }
    document.documentElement.classList.toggle("dark", this.themeToggle());
  }

  setTheme(dark: boolean) {
    this.themeToggle.set(dark);
    localStorage.setItem("Theme", dark.toString());
    document.documentElement.classList.toggle("dark", dark);
  }

  get theme() {
    return this.themeToggle();
  }
}
