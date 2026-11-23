import { Component, computed, inject, input } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { languageService } from "../../../core/services/language.service";
import { Notification } from "../../models/notification";
import { timeAgo } from "../../utils/time-ago";
import { Icon } from "../icon/icon";

@Component({
  selector: "app-notification-card",
  imports: [TranslocoPipe, Icon],
  templateUrl: "./notification-card.html",
  styleUrl: "./notification-card.css",
})
export class NotificationCard {
  private languageService = inject(languageService);

  notification = input.required<Notification>();

  // The icon of its kind: a product, an order, an API key, the account
  icon = computed(() => {
    const type = this.notification().type;
    if (type.startsWith("Product")) {
      return "inventory_2";
    }
    if (type.startsWith("Order") || type === "PaymentFailed") {
      return "receipt_long";
    }
    if (type.startsWith("ApiKey")) {
      return "key";
    }
    return "security";
  });

  // "5 minutes ago", in the language of the page
  time = computed(() => {
    const createdAt = this.notification().createdAt;
    return timeAgo(createdAt, this.languageService.lang());
  });
}