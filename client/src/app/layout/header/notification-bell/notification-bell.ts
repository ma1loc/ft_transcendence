import { Component, computed, inject } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { NotificationService } from "../../../core/services/notification.service";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";

@Component({
  selector: "app-notification-bell",
  imports: [TranslocoPipe, Icon, IconButton],
  templateUrl: "./notification-bell.html",
  styleUrl: "./notification-bell.css",
})
export class NotificationBell {
  private notificationService = inject(NotificationService);

  unreadCount = this.notificationService.unreadCount;

  // null hides the badge (IconButton shows it only when it's not null)
  badge = computed(() => {
    const count = this.unreadCount();
    if (count === 0) {
      return null;
    }
    return count > 9 ? "9+" : count;
  });
}