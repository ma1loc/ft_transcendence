import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";

@Component({
  selector: "app-notifications",
  imports: [TranslocoPipe],
  templateUrl: "./notifications.html",
  styleUrl: "./notifications.css",
})
export class Notifications {}