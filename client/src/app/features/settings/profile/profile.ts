import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { InputField } from "../../../shared/directives/input";
import { Avatar } from "../../../shared/components/avatar/avatar";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";

@Component({
  imports: [TranslocoPipe, Button, InputField, Avatar, Icon, IconButton],
  selector: "app-profile",
  styleUrl: "./profile.css",
  templateUrl: "./profile.html",
})
export class Profile {}
