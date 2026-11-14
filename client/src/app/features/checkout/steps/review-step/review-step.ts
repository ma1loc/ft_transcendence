import { Component, output } from "@angular/core";
import { Icon } from "../../../../shared/components/icon/icon";
import { Button } from "../../../../shared/components/button/button";
import { Separator } from "../../../../shared/directives/separator";
import { RouterLink } from "@angular/router";

@Component({
  imports: [Icon, Button, Separator, RouterLink],
  selector: "app-review-step",
  styleUrls: ["../style.css", "./review-step.css"],
  templateUrl: "./review-step.html",
})
export class ReviewStep {
  back = output<number>();
  goTo = output<number>();
}
