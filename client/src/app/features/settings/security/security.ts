import { Component } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { InputField } from "../../../shared/directives/input";
import { Separator } from "../../../shared/directives/separator";

@Component({
  imports: [TranslocoPipe, Button, Icon, InputField, Separator],
  selector: "app-security",
  styleUrl: "./security.css",
  templateUrl: "./security.html",
})
export class Security {}
