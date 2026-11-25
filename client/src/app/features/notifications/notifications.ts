import { Component, DestroyRef, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { Subscription } from "rxjs";
import { NotificationService } from "../../core/services/notification.service";
import { NotificationCard } from "../../shared/components/notification-card/notification-card";
import { Paginator } from "../../shared/components/paginator/paginator";
import { Notification } from "../../shared/models/notification";

// 10 a page, no Per page menu
const PAGE_SIZE = 10;

@Component({
  selector: "app-notifications",
  imports: [TranslocoPipe, NotificationCard, Paginator],
  templateUrl: "./notifications.html",
  styleUrl: "./notifications.css",
})
export class Notifications {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private notificationService = inject(NotificationService);

  pageSize = PAGE_SIZE;

  // From the address: /notifications?page=2. The page starts at 1, like the API
  page = signal(1);

  // The cards of this page, and how many there are on all the pages
  notifications = signal<Notification[]>([]);
  count = signal(0);

  private request?: Subscription;

  constructor() {
    // The address is the state: a new page, Back, a reload
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((query) => {
        this.page.set(readPage(query.get("page")));
        this.load();
      });
  }

  load() {
    // A new page stops the one that is still loading
    this.request?.unsubscribe();
    this.request = this.notificationService
      .getNotifications(this.page(), PAGE_SIZE)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        // A page after the last one (an old link): the last page.
        // replaceUrl: Back does not come back to the wrong page
        const lastPage = Math.max(1, Math.ceil(result.count / PAGE_SIZE));
        if (this.page() > lastPage) {
          this.goTo(lastPage, true);
          return;
        }
        this.notifications.set(result.data);
        this.count.set(result.count);
      });
  }

  // The paginator counts from 0, the address from 1
  onPageChange(pageIndex: number) {
    this.goTo(pageIndex + 1);
  }

  // Page 1 is left out of the address (null)
  private goTo(page: number, replaceUrl = false) {
    const queryParams = {
      page: page > 1 ? page : null,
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
