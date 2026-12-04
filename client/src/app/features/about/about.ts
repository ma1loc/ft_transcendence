import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Avatar } from "../../shared/components/avatar/avatar";
import { features, team } from "./about-data";

@Component({
  selector: "app-about",
  imports: [TranslocoPipe, Avatar],
  templateUrl: "./about.html",
  styleUrl: "./about.css",
})
export class About {
  readonly team = team;
  readonly features = features;
}
