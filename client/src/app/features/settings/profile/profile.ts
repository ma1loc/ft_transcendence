import { Component, inject, signal } from "@angular/core";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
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
import { ConfirmationDialogService } from "../../../core/services/confirmation-dialog.service";
import {
  DialogRequest,
  DialogType,
} from "../../../shared/models/confirmation-dialog.model";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { AvatarService } from "../../../core/services/avatar.service";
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
  accountServ = inject(AccountService);
  ConfirmationDialogServ = inject(ConfirmationDialogService);
  translocoServ = inject(TranslocoService);
  toastServ = inject(ToastService);
  avatarServ = inject(AvatarService);
  isLoading = signal<boolean>(false);

  profileGroupForm = new FormGroup({
    firstName: new FormControl(this.accountServ.currentUser()?.firstName, {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[A-Za-z_]+$/),
      ],
    }),
    lastName: new FormControl(this.accountServ.currentUser()?.lastName, {
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[A-Za-z_]+$/),
      ],
    }),
    email: new FormControl({
      value: this.accountServ.currentUser()?.email ?? "",
      disabled: true,
    }),
  });

  isInvalid(name: string) {
    return (
      this.profileGroupForm.get(name)?.invalid &&
      this.profileGroupForm.get(name)?.touched
    );
  }

  onCancel() {
    const dialogReq: DialogRequest = {
      title: this.translocoServ.translate("profile.discardConfirmation.title"),
      message: this.translocoServ.translate(
        "profile.discardConfirmation.message",
      ),
      iconName: "undo",
      confirmButtonLabel: this.translocoServ.translate(
        "profile.discardConfirmation.confirm",
      ),
      cancelButtonLabel: this.translocoServ.translate(
        "profile.discardConfirmation.cancel",
      ),
      type: DialogType.normal,
    };
    this.ConfirmationDialogServ.open(dialogReq, (answer) => {
      if (answer) {
        this.profileGroupForm.reset({
          firstName: this.accountServ.currentUser()?.firstName,
          lastName: this.accountServ.currentUser()?.lastName,
          email: this.accountServ.currentUser()?.email,
        });
      }
    });
  }

  onFileSelected(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";

    if (!file) return;

    if (file.type !== "image/png" && file.type !== "image/jpeg") {
      this.toastServ.exposeToastEvent(
        this.translocoServ.translate("profile.invalidPhotoType"),
        toastTypes.Warning,
      );
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      this.toastServ.exposeToastEvent(
        this.translocoServ.translate("profile.photoTooLarge"),
        toastTypes.Warning,
      );
      return;
    }

    this.accountServ.uploadAvatar(file).subscribe(
      {
        next: (res) => {
          const user = this.accountServ.currentUser();
          if (user)
            this.accountServ.currentUser.set({ ...user, avatar: { url: res.url } });
          this.toastServ.exposeToastEvent(
            this.translocoServ.translate("profile.photoSaved"),
            toastTypes.Success,
          )
        },
        error: () => {
          this.toastServ.exposeToastEvent(
            this.translocoServ.translate("profile.photoSaveFailed"),
            toastTypes.Error,
          )
        }
      }
    )
  }

  onSave() {
    if (this.profileGroupForm.invalid) return;

    this.isLoading.set(true);

    this.accountServ
      .updateProfile({
        firstName: this.profileGroupForm.value.firstName ?? "",
        lastName: this.profileGroupForm.value.lastName ?? "",
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.profileGroupForm.markAsPristine();
          this.toastServ.exposeToastEvent(
            this.translocoServ.translate("profile.saved"),
            toastTypes.Success,
          );
          this.accountServ.getUserInfo().subscribe();
        },
        error: () => {
          this.isLoading.set(false);
          this.toastServ.exposeToastEvent(
            this.translocoServ.translate("profile.saveFailed"),
            toastTypes.Error,
          );
        },
      });
  }

  onRemoveAvatar() {
    const dialogReq: DialogRequest = {
      title: this.translocoServ.translate("profile.removeConfirmation.title"),
      message: this.translocoServ.translate("profile.removeConfirmation.message"),
      iconName: "delete",
      confirmButtonLabel: this.translocoServ.translate("profile.removeConfirmation.confirm"),
      cancelButtonLabel: this.translocoServ.translate("profile.removeConfirmation.cancel"),
      type: DialogType.danger
    }
    this.ConfirmationDialogServ.open(dialogReq, (answer) => {
      if (answer) {
        this.accountServ.removeAvatar().subscribe({
          next: () => {
            const user = this.accountServ.currentUser();
            if (user)
              this.accountServ.currentUser.set({ ...user, avatar: null })
            this.toastServ.exposeToastEvent(
              this.translocoServ.translate("profile.photoRemoved"),
              toastTypes.Success)
          },
          error: () => {
            this.toastServ.exposeToastEvent(
              this.translocoServ.translate("profile.photoRemoveFailed"),
              toastTypes.Error)
          }
        })
      }
    });
  }
}
