import { Component } from "@angular/core";
import { Button } from "../../../shared/components/button/button";
import { InputField } from "../../../shared/directives/input";

@Component({
  imports: [Button, InputField],
  selector: "app-profile",
  styleUrl: "./profile.css",
  templateUrl: "./profile.html",
})
export class Profile {}
