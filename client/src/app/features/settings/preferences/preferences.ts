import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Separator } from "../../../shared/directives/separator";
import { languageService } from "../../../core/services/language.service";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { Menu } from "../../../shared/components/menu/menu";
import { MenuItem } from "../../../shared/components/menu-item/menu-item";
import { ThemeToggleService } from "../../../core/services/theme-toggle.service";
import { Radio } from "../../../shared/directives/radio";
@Component({
  imports: [TranslocoPipe, Separator, Button, Icon, Menu, MenuItem, Radio],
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
