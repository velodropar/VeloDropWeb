export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  currency: string;
  imageUrl: string | null;
  quantity: number;
  stock: number;
};

const KEY = 'velodrop_cart_v1';

export function readCart(): CartItem[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is CartItem =>
      item && typeof item.productId === 'string' && typeof item.name === 'string' &&
      Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0 &&
      Number.isInteger(item.stock) && item.stock >= 0,
    );
  } catch { return []; }
}

export function writeCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('velodrop-cart-updated'));
}

export function addCartItem(item: Omit<CartItem, 'quantity'>) {
  const items = readCart();
  const existing = items.find((entry) => entry.productId === item.productId);
  if (existing) existing.quantity = Math.min(existing.quantity + 1, Math.min(20, item.stock));
  else if (item.stock > 0) items.push({ ...item, quantity: 1 });
  writeCart(items);
}

export function clearCart() { writeCart([]); }
