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
  version: number;
};
