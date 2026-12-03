export type CartItemStatus = "available" | "stockShort" | "unavailable";

// One line of the cart, as the API sends it (CartItem.cs)
export type CartItem = {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  availableQuantity: number;
  status: CartItemStatus;
  pictureUrl: string;
  brand: string;
  type: string;
};

// The user's cart, as the API sends it (ShoppingCart.cs)
export type Cart = {
  id: string;
  items: CartItem[];
  deliveryMethodId: number | null;
  revision: string | null;
};

// The service adds the current revision when it sends an action.
export type CartAction =
  | { type: "add"; productId: number; amount: number }
  | { type: "setQuantity"; productId: number; quantity: number }
  | { type: "remove"; productId: number }
  | { type: "clear" }
  | { type: "setDeliveryMethod"; deliveryMethodId: number | null };

// What the hub sends to the user when their cart changes
export type CartEvent = {
  revision: string | null;
};
