import { ChipStatus } from "../components/status-chip/status-chip"
import { Address } from "./user"

export type OrderItem = {
  id: number,
  productId: number | null,
  productName: string,
  pictureUrl: string,
  unitPrice: number,
  quantity: number,
  lineTotal: number
}

export type SellerOrder = {
  id: number,
  sellerId: string,
  sellerName: string,
  fulfillmentStatus: ChipStatus,
  subtotal: number,
  items: OrderItem[]
}

export type Order = {
  id: number,
  orderDate: string,
  status: "PendingPayment" | "Paid" | "PaymentFailed" | "Cancelled" | "Refunded",
  currency: string,
  shippingAddress: Address,
  deliveryMethodId: number | null,
  subtotal: number,
  deliveryFee: number,
  total: number,
  sellerOrders: SellerOrder[]
}

export type OrdersPage = {
  pageIndex: number,
  pageSize: number,
  totalCount: number,
  items: Order[]
}

/*  TODO:
  > SALES ENDPOINTS BACKEND
  GET /api/orders/sales/{id}
*/
export type Sale = {
  id: number,
  orderId: number,
  paidAt: string,
  status: ChipStatus,
  buyerName: string,
  shippingAddress: Address,
  deliveryMethodName: string,
  items: OrderItem[],
  subtotal: number
}
