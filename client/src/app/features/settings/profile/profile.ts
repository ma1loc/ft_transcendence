import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { InputField } from "../../../shared/directives/input";
import { Avatar } from "../../../shared/components/avatar/avatar";

@Component({
  imports: [TranslocoPipe, Button, InputField, Avatar],
  selector: "app-profile",
  styleUrl: "./profile.css",
  templateUrl: "./profile.html",
})
export class Profile {}
