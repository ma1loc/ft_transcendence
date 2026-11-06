import { Component, signal } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { InputField } from "../../../shared/directives/input";
import { Separator } from "../../../shared/directives/separator";
import { IconButton } from "../../../shared/components/icon-button/icon-button";

@Component({
  imports: [TranslocoPipe, Button, Icon, InputField, Separator, IconButton],
  selector: "app-security",
  styleUrl: "./security.css",
  templateUrl: "./security.html",
})
export class Security {
  private currentVisible = signal(false);
  private newVisible = signal(false);
  private confirmVisible = signal(false);

  toggleCurrent() {
    this.currentVisible.set(!this.currentVisible());
  }

  toggleNew() {
    this.newVisible.set(!this.newVisible());
  }

  toggleConfirm() {
    this.confirmVisible.set(!this.confirmVisible());
  }

  get showCurrent() {
    return this.currentVisible();
  }

  get showNew() {
    return this.newVisible();
  }

  get showConfirm() {
    return this.confirmVisible();
  }
}
