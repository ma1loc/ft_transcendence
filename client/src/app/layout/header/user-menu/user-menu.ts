import { Component, inject } from "@angular/core";
import { AccountService } from "../../../core/services/account.service";
import { AvatarService } from "../../../core/services/avatar.service";
import { MatIcon } from "@angular/material/icon";

@Component({
  imports: [MatIcon],
  selector: "app-user-menu",
  styleUrl: "./user-menu.css",
  templateUrl: "./user-menu.html",
})
export class UserMenu {
  avatarService = inject(AvatarService);
}
