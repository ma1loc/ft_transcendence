import { Component, signal } from "@angular/core";

@Component({
  imports: [],
  selector: "app-two-factor-setup-dialog",
  styleUrl: "./two-factor-setup-dialog.css",
  templateUrl: "./two-factor-setup-dialog.html",
})
export class TwoFactorSetupDialog {
	towFactorSteps = signal(1);
	towFactorTotalSteps = 3;
}
