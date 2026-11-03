import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { InputField } from "../../../shared/directives/input";

@Component({
  imports: [TranslocoPipe, Button, InputField],
  selector: "app-profile",
  styleUrl: "./profile.css",
  templateUrl: "./profile.html",
})
export class Profile {}
