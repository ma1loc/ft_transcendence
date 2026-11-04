import { Directive } from "@angular/core";

@Directive({
  selector: "input[type=radio][appRadio]",
  host: { class: "app-radio" },
})
export class Radio {}