// The kinds of notification. Same names as the backend's NotificationType
export type NotificationType =
  | "ProductCreated"
  | "ProductUpdated"
  | "ProductDeleted"
  | "ApiKeyCreated"
  | "ApiKeyRevoked"
  | "AccountCreated"
  | "ProfileUpdated"
  | "AddressSaved"
  | "AvatarUpdated"
  | "AvatarRemoved"
  | "RoleChanged"
  | "UserDeleted"
  | "OrderPlaced"
  | "OrderPaid"
  | "OrderReceived"
  | "PaymentFailed"
  | "OrderCancelled"
  | "OrderShipped"
  | "OrderDelivered"
  | "OrderRefunded"
  | "NewProduct";

// One notification, as the API sends it (NotificationDto)
export type Notification = {
  id: number;
  type: NotificationType;
  // The product or the order it is about. null: none, or it is gone
  referenceId: number | null;
  // The product name, or the order number like "#7". null: no name
  referenceName: string | null;
  isRead: boolean;
  // UTC, ends with "Z"
  createdAt: string;
};
