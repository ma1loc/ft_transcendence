import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterOutlet, RouterLinkWithHref } from "@angular/router";
import { Button } from "../../shared/components/button/button";
import { Icon } from "../../shared/components/icon/icon";

@Component({
  imports: [TranslocoPipe, RouterOutlet, RouterLinkWithHref, Button, Icon],
  selector: "app-settings",
  styleUrl: "./settings.css",
  templateUrl: "./settings.html",
})
export class Settings {}
