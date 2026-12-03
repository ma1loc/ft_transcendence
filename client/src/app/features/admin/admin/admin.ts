import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { Icon } from "../../../shared/components/icon/icon";

@Component({
  imports: [TranslocoPipe, RouterLink, Icon, RouterOutlet, RouterLinkActive],
  selector: "app-admin",
  styleUrl: "./admin.css",
  templateUrl: "./admin.html",
})
export class Admin {
  readonly tabs = [
    { path: "users", icon: "person", label: "admin.tabs.users" },
    { path: "orders", icon: "receipt", label: "admin.tabs.orders" },
  ]
}
