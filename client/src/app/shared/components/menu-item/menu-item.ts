import { Component } from "@angular/core";

@Component({
  selector: "button[appMenuItem], a[appMenuItem]",
  styleUrl: "./menu-item.css",
  templateUrl: "./menu-item.html",
  host: { role: "menuitem" },
})
export class MenuItem {}
