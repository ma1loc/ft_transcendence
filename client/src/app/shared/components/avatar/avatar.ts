import { Component, inject, input } from "@angular/core";
import { AvatarService } from "../../../core/services/avatar.service";

type AvatarSize = "sm" | "md" | "lg";

@Component({
  selector: "app-avatar",
  styleUrl: "./avatar.css",
  template: "{{ avatarService.getUserAvatar }}",
  host: {
    "aria-hidden": "true",
    "[class.md]": "size() === 'md'",
    "[class.lg]": "size() === 'lg'",
  },
})
export class Avatar {
  avatarService = inject(AvatarService);

  // <app-avatar />           -> "sm"
  // <app-avatar size="lg" /> -> "lg"
  size = input<AvatarSize>("sm");
}
