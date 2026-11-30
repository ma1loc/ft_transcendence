import { Component, computed, inject, input } from "@angular/core";
import { AvatarService } from "../../../core/services/avatar.service";

type AvatarSize = "sm" | "md" | "lg";

@Component({
  selector: "app-avatar",
  styleUrl: "./avatar.css",
  template: "{{ initials() }}",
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

  // Another person's name: "Aicha Benali" -> "AB".
  // Empty: the initials of the user who is logged in
  name = input("");

  initials = computed(() => {
    const name = this.name().trim();
    if (name === "") {
      return this.avatarService.getUserAvatar;
    }

    const words = name.split(" ").filter((word) => word !== "");
    const first = words[0].charAt(0);
    const last = words.length > 1 ? words[words.length - 1].charAt(0) : "";
    return (first + last).toUpperCase();
  });
}
