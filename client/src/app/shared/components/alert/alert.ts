import { Component, input } from "@angular/core";
import { Icon } from "../icon/icon";

type AlertTypes = "error" | "success";

@Component({
  imports: [Icon],
  selector: "app-alert",
  styleUrl: "./alert.css",
  templateUrl: "./alert.html",
  host: {
    "[class.error]": "type() === 'error'",
    "[class.success]": "type() === 'success'",
    "[attr.role]": "type() === 'error' ? 'alert' : 'status'",
  },
})
export class Alert {
  type = input<AlertTypes>("error");
}
