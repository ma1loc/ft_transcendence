
export type AdminRole = "Admin" | "User";
export type AdminUser = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  role: AdminRole;
  avatarUrl: string | null;
};

export type AdminOrderStatus = "PendingPayment" | "Paid" | "PaymentFailed" | "Cancelled" | "Refunded";
export type AdminOrder = {
  orderId: number;
  buyerEmail: string | null;
  createdAt: string;
  total: number;
  status: AdminOrderStatus;
};
