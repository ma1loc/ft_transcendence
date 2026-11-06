import { Component, inject } from "@angular/core";
import { InputField } from "../../../../shared/directives/input";
import { Button } from "../../../../shared/components/button/button";
import { DialogHostService } from "../../../../core/services/dialog-host.service";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { TranslocoPipe } from "@jsverse/transloco";

@Component({
  imports: [InputField, Button, ReactiveFormsModule, TranslocoPipe],
  selector: "app-create-api-key-dialog",
  styleUrl: "./create-api-key-dialog.css",
  templateUrl: "./create-api-key-dialog.html",
})
export class CreateApiKeyDialog {
  dialogHostServ = inject(DialogHostService);

  apiKeyForm = new FormGroup({
    apiKeyName: new FormControl("", {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(40),
        Validators.pattern(/^[a-zA-Z0-9_]+$/),
      ],
    }),
  });

  get isApiKeyNameInvalid() {
    return (
      this.apiKeyForm.controls.apiKeyName.invalid &&
      this.apiKeyForm.controls.apiKeyName.touched &&
      this.apiKeyForm.controls.apiKeyName.dirty
    );
  }

  onCreate() {
    if (this.apiKeyForm.invalid) return;

    // TODO: back-end api called here

    this.dialogHostServ.close();
  }
}
