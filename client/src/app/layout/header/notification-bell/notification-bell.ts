import { Component, computed, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { NotificationService } from "../../../core/services/notification.service";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { IconButton } from "../../../shared/components/icon-button/icon-button";
import { Menu } from "../../../shared/components/menu/menu";
import { NotificationCard } from "../../../shared/components/notification-card/notification-card";
import { Separator } from "../../../shared/directives/separator";
import { Notification } from "../../../shared/models/notification";

@Component({
  selector: "app-notification-bell",
  imports: [RouterLink, TranslocoPipe, Button, Icon, IconButton, Menu, NotificationCard, Separator],
  templateUrl: "./notification-bell.html",
  styleUrl: "./notification-bell.css",
})
export class NotificationBell {
  private notificationService = inject(NotificationService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  unreadCount = this.notificationService.unreadCount;

  // The newest 5, loaded each time the list opens
  notifications = signal<Notification[]>([]);

  // true while the list loads: no "No notifications yet" before it comes
  loading = signal(false);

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
    this.loading.set(true);
    this.notificationService
      .getNotifications(1, 5)
      .subscribe({
        next: (page) => {
          this.notifications.set(page.data);
          this.loading.set(false);
        },
        error: () => {
          this.notifications.set([]);
          this.loading.set(false);
        },
      });
  }

  // Every notification, on every page. The cards change here,
  // the bell's number in the service
  markAllAsRead() {
    this.notificationService
      .markAllAsRead()
      .subscribe(() => {
        this.notifications.update((list) =>
          list.map((notification) => ({ ...notification, isRead: true })),
        );
      });
  }


  // A click on a card's link: its page opens, so the list closes.
  // An unread card becomes read
  openCard(notification: Notification, menu: Menu) {
    menu.close();
    if (!notification.isRead) {
      this.markAsRead(notification.id);
    }
  }

  // Only this card changes: a copy of it with isRead true
  markAsRead(id: number) {
    this.notificationService
      .markAsRead(id)
      .subscribe(() => {
        this.notifications.update((list) =>
          list.map((notification) =>
            notification.id === id ? { ...notification, isRead: true } : notification,
          ),
        );
      });
  }

  // Load the list again: the next notification moves up
  deleteNotification(id: number) {
    this.notificationService
      .deleteNotification(id)
      .subscribe({
        next: () => this.loadList(),
        error: () => {
          const message = this.transloco.translate("notifications.deleteError");
          this.toastService.exposeToastEvent(message, toastTypes.Error);
        },
      });
  }
}