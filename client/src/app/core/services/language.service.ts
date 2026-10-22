import { inject, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";

@Injectable({ providedIn: "root" })
export class languageService {
  defualtLang = "en";
  translocoServ = inject(TranslocoService);

  // lang supported: 'en', 'fr', 'ar'
  constructor() {
    // TODO: save the language in the 'localStorage'
  }

  ChangeLang(lang: string): void {
    this.translocoServ.setActiveLang(lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }
}
