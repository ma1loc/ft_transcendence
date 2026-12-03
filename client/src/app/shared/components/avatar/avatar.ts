import { Component, computed, inject, input } from "@angular/core";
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
  url = input<string | null>(null);
  avatarUrl = input<string | null>(null);
  name = input<string | null>(null);

  nameInitials = computed(() =>
    (this.name() ?? "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase(),
  );
}
