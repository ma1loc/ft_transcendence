import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterOutlet, RouterLinkWithHref, RouterLinkActive } from "@angular/router";
import { Button } from "../../shared/components/button/button";
import { Icon } from "../../shared/components/icon/icon";

@Component({
  imports: [TranslocoPipe, RouterOutlet, RouterLinkWithHref, RouterLinkActive, Button, Icon],
  selector: "app-settings",
  styleUrl: "./settings.css",
  templateUrl: "./settings.html",
})
export class Settings {
  readonly tabs = [
    { path: "profile", icon: "person", label: "profileMenu.profile" },
    { path: "preferences", icon: "settings", label: "profileMenu.preferences" },
    { path: "security", icon: "lock", label: "profileMenu.security" },
    { path: "api-keys", icon: "key", label: "profileMenu.apiKeys" },
  ];
}
