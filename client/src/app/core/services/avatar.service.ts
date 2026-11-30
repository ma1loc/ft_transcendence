import { inject, Injectable, signal } from "@angular/core";
import { AccountService } from "./account.service";

@Injectable({ providedIn: "root" })
export class AvatarService {
  private avatarToggleStat = signal<boolean>(false);
  private currentUser = inject(AccountService);

  avatarToggle() {
    this.avatarToggleStat.set(!this.avatarToggleStat());
  }

  // TODO: fetching the image || default
  get getUserAvatar() {
    const user = this.currentUser.currentUser();
    const firstNameChar = user ? user?.firstName.charAt(0) : "";
    const lastNameChar = user ? user?.lastName.charAt(0) : "";

    return (firstNameChar + lastNameChar).toUpperCase();
  }

  get getAvatarStat() {
    return this.avatarToggleStat();
  }

  get getFullName() {
    const user = this.currentUser.currentUser();
    const firstNameChar = user ? user?.firstName : "";
    const lastNameChar = user ? user?.lastName : "";

    return (firstNameChar + " " + lastNameChar).toUpperCase();
  }

  get getAvatarUrl() {
    return this.currentUser.currentUser()?.avatar?.url ?? null;
  }
}
