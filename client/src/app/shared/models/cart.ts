// One line of the cart, as the API sends it (CartItem.cs)
export type CartItem = {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  pictureUrl: string;
  brand: string;
  type: string;
};

// The user's cart, as the API sends it (ShoppingCart.cs)
export type Cart = {
  id: string;
  items: CartItem[];
  deliveryMethodId: number | null;
  clientSecret: string | null;
  paymentIntentId: string | null;
};

// One line of a visitor's cart, kept in the browser (localStorage).
// A CartItem fits it too: it has these two fields
export type LocalCartItem = {
  productId: number;
  quantity: number;
};

