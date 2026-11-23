import { HttpParams } from "@angular/common/http";
import { delay, of } from "rxjs";
import { Notification, NotificationType } from "../../shared/models/notification";
import { Pagination } from "../../shared/models/pagination";

// Fake notifications, until the API sends them.
// NotificationService calls these functions in place of HttpClient

// The time a fake answer takes, like a real request
const WAIT = 300;

const HOUR = 60;
const DAY = 24 * HOUR;

// One fake notification, made `minutes` before now
function row(
  id: number,
  type: NotificationType,
  referenceId: number | null,
  referenceName: string | null,
  isRead: boolean,
  minutes: number,
): Notification {
  const time = Date.now() - minutes * 60 * 1000;
  // toISOString() gives UTC with a "Z", like the API
  const createdAt = new Date(time).toISOString();
  return { id, type, referenceId, referenceName, isRead, createdAt };
}

// Newest first, like the API sends them
let notifications: Notification[] = [
  row(12, "ProductCreated", 1, "Essence Mascara Lash Princess", false, 5),
  row(11, "OrderPlaced", 7, "#7", false, 40),
  row(10, "ApiKeyCreated", null, null, false, 2 * HOUR),
  row(9, "ProductUpdated", 2, "Eyeshadow Palette with Mirror", true, 3 * HOUR),
  row(8, "ProfileUpdated", null, null, false, 5 * HOUR),
  row(7, "OrderShipped", 7, "#7", true, DAY + HOUR),
  row(6, "ProductDeleted", null, "Red Lipstick", true, 2 * DAY),
  row(5, "AvatarUpdated", null, null, false, 3 * DAY),
  row(4, "ApiKeyRevoked", null, null, true, 5 * DAY),
  row(3, "RoleChanged", null, null, true, 8 * DAY),
  row(2, "UserDeleted", null, null, true, 12 * DAY),
  row(1, "AccountCreated", null, null, true, 30 * DAY),
];

// GET notifications: the asked page, with only the unread ones if unreadOnly is true.
// pageIndex starts at 1, like the API
export function fakeGetNotifications(params: HttpParams) {
  const pageIndex = Number(params.get("pageIndex"));
  const pageSize = Number(params.get("pageSize"));
  const unreadOnly = params.get("unreadOnly") === "true";

  let rows = notifications;
  if (unreadOnly) {
    rows = rows.filter((notification) => !notification.isRead);
  }

  const start = (pageIndex - 1) * pageSize;
  const page: Pagination<Notification> = {
    pageIndex,
    pageSize,
    count: rows.length,
    data: rows.slice(start, start + pageSize),
  };
  return of(page).pipe(delay(WAIT));
}

// PUT notifications/{id}/read: a new object, like a new answer from the API
export function fakeMarkAsRead(id: number) {
  notifications = notifications.map((notification) =>
    notification.id === id ? { ...notification, isRead: true } : notification,
  );
  return of(undefined).pipe(delay(WAIT));
}

// PUT notifications/read: every notification is read
export function fakeMarkAllAsRead() {
  notifications = notifications.map((notification) => ({ ...notification, isRead: true }));
  return of(undefined).pipe(delay(WAIT));
}

// DELETE notifications/{id}
export function fakeDeleteNotification(id: number) {
  notifications = notifications.filter((notification) => notification.id !== id);
  return of(undefined).pipe(delay(WAIT));
}
