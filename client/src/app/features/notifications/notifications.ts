import { Component, computed, DestroyRef, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { Subscription } from "rxjs";
import { NotificationService } from "../../core/services/notification.service";
import { ToastService, toastTypes } from "../../core/services/toast.service";
import { Button } from "../../shared/components/button/button";
import { EmptyState } from "../../shared/components/empty-state/empty-state";
import { NotificationCard } from "../../shared/components/notification-card/notification-card";
import { Paginator } from "../../shared/components/paginator/paginator";
import { Notification } from "../../shared/models/notification";

// 10 a page, no Per page menu
const PAGE_SIZE = 10;

@Component({
  selector: "app-notifications",
  imports: [TranslocoPipe, Button, EmptyState, NotificationCard, Paginator],
  templateUrl: "./notifications.html",
  styleUrl: "./notifications.css",
})
export class Notifications {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private notificationService = inject(NotificationService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  pageSize = PAGE_SIZE;

  // The number on the Unread tab, and on the bell
  unreadCount = this.notificationService.unreadCount;

  // From the address: /notifications?page=2&show=unread.
  // The page starts at 1, like the API
  page = signal(1);
  unreadOnly = signal(false);

  // The cards of this page, and how many there are on all the pages of this tab
  notifications = signal<Notification[]>([]);
  count = signal(0);

  // The cards of today, then the older ones
  today = computed(() => {
    const list = this.notifications();
    return list.filter((notification) => isToday(notification.createdAt));
  });
  earlier = computed(() => {
    const list = this.notifications();
    return list.filter((notification) => !isToday(notification.createdAt));
  });

  // The number on the All tab. null: not known yet
  allCount = signal<number | null>(null);

  // true while a page loads; true when it did not load
  loading = signal(false);
  error = signal(false);

  // The first load: grey cards. A new page: the old cards stay until it comes
  showSkeleton = computed(() => this.loading() && this.notifications().length === 0);
  skeletonCards = Array.from({ length: PAGE_SIZE }, (_, index) => index);

  // Loaded, and no card to show
  private loadedEmpty = computed(
    () => !this.loading() && !this.error() && this.notifications().length === 0,
  );

  // No notifications at all
  showNone = computed(
    () => this.loadedEmpty() && (!this.unreadOnly() || this.allCount() === 0),
  );

  // The Unread tab, with none unread
  showNoUnread = computed(
    () => this.loadedEmpty() && this.unreadOnly() && this.allCount() !== 0,
  );

  private request?: Subscription;

  constructor() {
    // The address is the state: a new page, Back, a reload
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((query) => {
        this.page.set(readPage(query.get("page")));
        this.unreadOnly.set(query.get("show") === "unread");
        this.load();
      });
  }

  load() {
    // A new page stops the one that is still loading
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(false);
    this.request = this.notificationService
      .getNotifications(this.page(), PAGE_SIZE, this.unreadOnly())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          // A page after the last one (an old link, the last card deleted): the last page.
          // replaceUrl: Back does not come back to the wrong page.
          // Still loading: the last page loads next
          const lastPage = Math.max(1, Math.ceil(result.count / PAGE_SIZE));
          if (this.page() > lastPage) {
            this.goTo(lastPage, this.unreadOnly(), true);
            return;
          }
          this.loading.set(false);
          this.notifications.set(result.data);
          this.count.set(result.count);
        },
        // Only the error box: no cards, no pages
        error: () => {
          this.loading.set(false);
          this.error.set(true);
          this.notifications.set([]);
          this.count.set(0);
        },
      });
    this.loadAllCount();
  }


  // The count of a page of 1 = how many notifications in all
  loadAllCount() {
    this.notificationService
      .getNotifications(1, 1)
      .subscribe({
        next: (result) => this.allCount.set(result.count),
        error: () => this.allCount.set(null),
      });
  }

  // A new tab starts at page 1
  showAll() {
    this.goTo(1, false);
  }

  showUnread() {
    this.goTo(1, true);
  }

  // Every page, not only this one. The cards of this page become read
  markAllAsRead() {
    this.notificationService
      .markAllAsRead()
      .subscribe(() => {
        this.notifications.update((list) =>
          list.map((notification) => ({ ...notification, isRead: true })),
        );
      });
  }

  // The card becomes read and stays, also on the Unread tab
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

  // A click on a card's link: an unread card becomes read
  openCard(notification: Notification) {
    if (!notification.isRead) {
      this.markAsRead(notification.id);
    }
  }

  // Load the page again: the next card moves up, the counts change
  deleteNotification(id: number) {
    this.notificationService
      .deleteNotification(id)
      .subscribe({
        next: () => this.load(),
        error: () => {
          const message = this.transloco.translate("notifications.deleteError");
          this.toastService.exposeToastEvent(message, toastTypes.Error);
        },
      });
  }

  // The paginator counts from 0, the address from 1
  onPageChange(pageIndex: number) {
    this.goTo(pageIndex + 1, this.unreadOnly());
  }

  // Page 1 and the All tab are left out of the address (null)
  private goTo(page: number, unreadOnly: boolean, replaceUrl = false) {
    const queryParams = {
      page: page > 1 ? page : null,
      show: unreadOnly ? "unread" : null,
    };
    this.router.navigate(["/notifications"], { queryParams, replaceUrl });
  }
}

// "2" -> 2. Not a whole number, or under 2: the first page
function readPage(value: string | null) {
  const page = Number(value);
  if (Number.isInteger(page) && page > 1) {
    return page;
  }
  return 1;
}

// true when the date is today, in the user's time zone
function isToday(isoDate: string) {
  const date = new Date(isoDate);
  const now = new Date();
  return date.toDateString() === now.toDateString();
}
