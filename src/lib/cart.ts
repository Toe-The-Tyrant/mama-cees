import { normalizePhone } from './contact';

export type CartLine = { key: string; slug: string; name: string; option?: string; img?: string; qty: number };

export function lineKey(slug: string, option?: string): string {
  return option ? `${slug}::${option}` : slug;
}

export function addItem(cart: CartLine[], item: Omit<CartLine, 'key' | 'qty'>): CartLine[] {
  const key = lineKey(item.slug, item.option);
  const found = cart.find((l) => l.key === key);
  if (found) return cart.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
  const line: CartLine = { key, slug: item.slug, name: item.name, qty: 1 };
  if (item.option) line.option = item.option;
  if (item.img) line.img = item.img;
  return [...cart, line];
}

export function setQty(cart: CartLine[], key: string, qty: number): CartLine[] {
  return qty <= 0 ? cart.filter((l) => l.key !== key) : cart.map((l) => (l.key === key ? { ...l, qty } : l));
}

export function cartCount(cart: CartLine[]): number {
  return cart.reduce((n, l) => n + l.qty, 0);
}

export function orderMessage(shopName: string, cart: CartLine[]): string {
  const lines = cart.map((l) => `• ${l.qty} × ${l.name}${l.option ? ` (${l.option})` : ''}`).join('\n');
  return `Hi ${shopName}, I'd like to order:\n${lines}\n\nPlease send me the prices. Thank you!`;
}

export function orderUrl(phone: string, shopName: string, cart: CartLine[]): string {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(orderMessage(shopName, cart))}`;
}

/** Read a saved cart; anything malformed is dropped so a bad value never breaks the page. */
export function parseCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  return data.filter(
    (l): l is CartLine =>
      !!l && typeof l === 'object' &&
      typeof l.key === 'string' && typeof l.slug === 'string' && typeof l.name === 'string' &&
      Number.isInteger(l.qty) && l.qty > 0 &&
      (l.option === undefined || typeof l.option === 'string') &&
      (l.img === undefined || typeof l.img === 'string'),
  );
}
