import { LocalCartItem } from "../models/cart";

// The key of the visitor's cart in localStorage
const CART_KEY = "cart";

// The API's limits: 50 products in a cart, 1 to 99 of each
export const MAX_ITEMS = 50;
const MAX_QUANTITY = 99;

// The visitor's cart saved in the browser
export function readLocalCart(): LocalCartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
    if (!Array.isArray(saved) || saved.length > MAX_ITEMS || !saved.every(isCartLine)) {
      throw new Error("Invalid local cart data");
    }
    const ids = new Set(saved.map((item) => item.productId));
    if (ids.size !== saved.length) {
      throw new Error("Duplicate local cart items");
    }
    return saved.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
  } catch (error) {
    localStorage.removeItem(CART_KEY);
    throw error;
  }
}

// Saves the visitor's cart in the browser.
// true: saved. false: the browser refused (storage full or blocked)
export function saveLocalCart(items: LocalCartItem[]): boolean {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

// The list with this product at this quantity. Same order; a new product goes
// at the end; 0 takes it out
export function withQuantity(items: LocalCartItem[], productId: number, quantity: number) {
  const next = items.map((item) => ({
    productId: item.productId,
    quantity: item.productId === productId ? quantity : item.quantity,
  }));
  if (!next.some((item) => item.productId === productId)) {
    next.push({ productId, quantity });
  }
  return next.filter((item) => item.quantity > 0);
}

// The user's cart with the visitor's cart added. The same product adds up,
// 99 at most. Server lines first, 50 lines at most. The API checks the stock
export function mergeItems(server: LocalCartItem[], local: LocalCartItem[]) {
  // A Map keeps the order: the server lines, then the new ones
  const total = new Map<number, number>();
  for (const item of [...server, ...local]) {
    total.set(item.productId, (total.get(item.productId) ?? 0) + item.quantity);
  }

  return [...total]
    .map(([productId, quantity]) => ({
      productId,
      quantity: Math.min(quantity, MAX_QUANTITY),
    }))
    .slice(0, MAX_ITEMS);
}

// A whole product id (1 or more) and a whole quantity from 1 to 99
function isCartLine(value: unknown): value is LocalCartItem {
  const item = value as LocalCartItem | null;
  return (
    typeof item === "object" &&
    item !== null &&
    Number.isInteger(item.productId) &&
    item.productId > 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= MAX_QUANTITY
  );
}
