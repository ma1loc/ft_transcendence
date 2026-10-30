import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterOutlet, RouterLinkWithHref } from '@angular/router';

@Component({
  imports: [TranslocoPipe, RouterOutlet, RouterLinkWithHref],
  selector: "app-settings",
  styleUrl: "./settings.css",
  templateUrl: "./settings.html",
})
export class Settings {}
