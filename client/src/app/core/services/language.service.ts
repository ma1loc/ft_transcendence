import { inject, Injectable, signal } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { environment } from "../../../environments/environment";

@Injectable({ providedIn: "root" })
export class languageService {
  translocoServ = inject(TranslocoService);
  defaultLang = environment.defaultLang;
  userLang = localStorage.getItem("language");
  dir = signal<'ltr' | 'rtl'>('ltr');
  lang = signal(this.userLang ?? this.defaultLang);

  constructor() {
    if (!this.userLang) {
      localStorage.setItem("language", this.defaultLang);
    } else if (this.userLang !== this.defaultLang) {
      this.changeLang(this.userLang);
    }
  }

  changeLang(lang: string): void {
    this.translocoServ.setActiveLang(lang);
    
    if (localStorage.getItem("language") !== lang) {
      localStorage.setItem("language", lang);
    }

    document.documentElement.dir = (lang === "ar") ? "rtl" : "ltr";
    this.dir.set((lang === "ar") ? "rtl" : "ltr");
    this.lang.set(lang);
  }

}
