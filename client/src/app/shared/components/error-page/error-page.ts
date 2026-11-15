import { Component, input } from "@angular/core";
import { Icon } from "../icon/icon";

@Component({
  selector: "app-error-page",
  imports: [Icon],
  templateUrl: "./error-page.html",
  styleUrl: "./error-page.css",
})
export class ErrorPage {
  // A file name in public/icons: "search_off", "error", "wifi_off"
  icon = input.required<string>();

  // "Error 404". Empty: no code line
  code = input("");

  heading = input.required<string>();
  lead = input("");
}
