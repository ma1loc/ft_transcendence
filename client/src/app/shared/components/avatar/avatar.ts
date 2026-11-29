import { Component, inject, input } from "@angular/core";
import { AvatarService } from "../../../core/services/avatar.service";

type AvatarSize = "sm" | "md" | "lg";

@Component({
  selector: "app-avatar",
  styleUrl: "./avatar.css",
  templateUrl: "./avatar.html",
  host: {
    "aria-hidden": "true",
  },
})
export class Avatar {
  avatarService = inject(AvatarService);

  // <app-avatar />           -> "sm"
  // <app-avatar size="lg" /> -> "lg"
  size = input<AvatarSize>("sm");
}
