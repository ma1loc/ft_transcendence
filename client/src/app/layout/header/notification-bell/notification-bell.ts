import { Component, computed, inject, signal } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { NotificationService } from "../../../core/services/notification.service";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { Menu } from "../../../shared/components/menu/menu";
import { NotificationCard } from "../../../shared/components/notification-card/notification-card";
import { Separator } from "../../../shared/directives/separator";
import { Notification } from "../../../shared/models/notification";

@Component({
  selector: "app-notification-bell",
  imports: [TranslocoPipe, Icon, IconButton, Menu, NotificationCard, Separator],
  templateUrl: "./notification-bell.html",
  styleUrl: "./notification-bell.css",
})
export class NotificationBell {
  private notificationService = inject(NotificationService);

  unreadCount = this.notificationService.unreadCount;

  // The newest 5, loaded each time the list opens
  notifications = signal<Notification[]>([]);

  // null hides the badge (IconButton shows it only when it's not null)
  badge = computed(() => {
    const count = this.unreadCount();
    if (count === 0) {
      return null;
    }
    return count > 9 ? "9+" : count;
  });

  // The bell's click runs before the menu opens or closes:
  // isOpen() is still false when the list is about to open
  onBellClick(menu: Menu) {
    if (!menu.isOpen()) {
      this.loadList();
    }
  }

  loadList() {
    this.notificationService.getNotifications(1, 5).subscribe({
      next: (page) => this.notifications.set(page.data),
      error: () => this.notifications.set([]),
    });
  }
}