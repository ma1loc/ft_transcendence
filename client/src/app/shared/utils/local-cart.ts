import { LocalCartItem } from "../models/cart";
import { Product } from "../models/product";

// The key of the visitor's cart in localStorage
const CART_KEY = "cart";

// The API's limits: 50 products in a cart, 1 to 99 of each
export const MAX_ITEMS = 50;
const MAX_QUANTITY = 99;

// The visitor's cart saved in the browser. Bad JSON, a bad line,
// or the same product twice: an empty cart
export function readLocalCart(): LocalCartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
    if (!Array.isArray(saved) || saved.length > MAX_ITEMS || !saved.every(isCartLine)) {
      return [];
    }
    const ids = new Set(saved.map((item) => item.productId));
    if (ids.size !== saved.length) {
      return [];
    }
    return saved.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
  } catch {
    return [];
  }
}

// Saves the visitor's cart in the browser
export function saveLocalCart(items: LocalCartItem[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // Storage full or blocked: the cart works until the next reload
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
// never more than its stock or 99; stock 0 or gone: out. Server items first, 50 at most
export function mergeItems(
  server: LocalCartItem[],
  local: LocalCartItem[],
  products: (Product | null)[],
) {
  const stock = new Map<number, number>();
  for (const product of products) {
    if (product) {
      stock.set(product.id, product.quantityInStock);
    }
  }

  // A Map keeps the order: the server items, then the new ones
  const total = new Map<number, number>();
  for (const item of [...server, ...local]) {
    total.set(item.productId, (total.get(item.productId) ?? 0) + item.quantity);
  }

  return [...total]
    .map(([productId, quantity]) => ({
      productId,
      quantity: Math.min(quantity, MAX_QUANTITY, stock.get(productId) ?? 0),
    }))
    .filter((item) => item.quantity > 0)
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
