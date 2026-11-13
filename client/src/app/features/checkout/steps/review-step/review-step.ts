import { Component, output } from "@angular/core";

@Component({
  imports: [],
  selector: "app-review-step",
  styleUrl: "./review-step.css",
  templateUrl: "./review-step.html",
})
export class ReviewStep {
  back = output<number>();
}
