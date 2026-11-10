import { Component, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Button } from "../../../shared/components/button/button";
import { InputField } from "../../../shared/directives/input";
import { Avatar } from "../../../shared/components/avatar/avatar";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { AccountService } from "../../../core/services/account.service";
import {
  FormGroup,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";

@Component({
  imports: [
    TranslocoPipe,
    Button,
    InputField,
    Avatar,
    Icon,
    IconButton,
    ReactiveFormsModule,
  ],
  selector: "app-profile",
  styleUrl: "./profile.css",
  templateUrl: "./profile.html",
})
export class Profile {
  accountService = inject(AccountService);

  profileGroupForm = new FormGroup({
    firstName: new FormControl(this.accountService.currentUser()?.firstName, {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(15),
        Validators.pattern(/[A-Za-z]/),
      ],
    }),
    lastName: new FormControl(this.accountService.currentUser()?.lastName, {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(15),
        Validators.pattern(/[A-Za-z]/),
      ],
    }),
    userName: new FormControl("No done yet", {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(15),
        Validators.pattern(/[A-Za-z]/),
      ],
    }),
    email: new FormControl({
      value: this.accountService.currentUser()?.email ?? "",
      disabled: true,
    }),
  });
}
