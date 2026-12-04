import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Avatar } from "../../shared/components/avatar/avatar";
import { Icon } from "../../shared/components/icon/icon";
import { features, team } from "./about-data";

@Component({
  selector: "app-about",
  imports: [TranslocoPipe, Avatar, Icon],
  templateUrl: "./about.html",
  styleUrl: "./about.css",
})
export class About {
  readonly team = team;
  readonly features = features;
}
