import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Separator } from "../../../shared/directives/separator";
import { languageService } from "../../../core/services/language.service";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { Menu } from "../../../shared/components/menu/menu";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";
import { Radio } from "../../../shared/directives/radio";
import { FormsModule } from "@angular/forms";
import { SingleList } from "../../../shared/components/lists/single-list/single-list";
import { SingleOption } from "../../../shared/components/lists/single-list/single-option";

@Component({
  imports: [
    TranslocoPipe,
    Separator,
    Button,
    Icon,
    Menu,
    Radio,
    SingleList,
    SingleOption,
    FormsModule,
  ],
  selector: "app-preferences",
  styleUrl: "./preferences.css",
  templateUrl: "./preferences.html",
})
export class Preferences {
  langService = inject(languageService);
  themeService = inject(ThemeToggleService);
  readonly langNames: Record<string, string> = {
    en: "English",
    fr: "Français",
    ar: "العربية",
  };
}
