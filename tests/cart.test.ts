import { describe, it, expect } from 'vitest';
import { addItem, setQty, cartCount, orderMessage, orderUrl, parseCart, lineKey, type CartLine } from '../src/lib/cart';

const foam = (option?: string) => ({ slug: 'foam', name: 'Foam', option });
const cement = { slug: 'cement', name: 'Cement' };

describe('cart', () => {
  it('same item and option increases qty', () => {
    const c = addItem(addItem([], foam('1 inch')), foam('1 inch'));
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ key: 'foam::1 inch', qty: 2 });
  });
  it('different options are separate lines', () => {
    expect(addItem(addItem([], foam('1 inch')), foam('½ inch'))).toHaveLength(2);
  });
  it('setQty to 0 removes; cartCount sums', () => {
    let c = addItem(addItem(addItem([], cement), cement), foam('1 inch'));
    expect(cartCount(c)).toBe(3);
    c = setQty(c, lineKey('cement'), 0);
    expect(c.map((l) => l.slug)).toEqual(['foam']);
  });
  it('builds the order message', () => {
    const c = addItem(addItem(addItem([], foam('1 inch')), foam('1 inch')), cement);
    expect(orderMessage('Mama Cees', c)).toBe(
      "Hi Mama Cees, I'd like to order:\n• 2 × Foam (1 inch)\n• 1 × Cement\n\nPlease send me the prices. Thank you!",
    );
  });
  it('builds the wa.me URL from any phone format', () => {
    const c = addItem([], cement);
    const url = orderUrl('054 919 4562', 'Mama Cees', c);
    expect(url.startsWith('https://wa.me/233549194562?text=')).toBe(true);
    expect(decodeURIComponent(url.split('text=')[1])).toBe(orderMessage('Mama Cees', c));
  });
  it('parseCart ignores junk', () => {
    for (const raw of [null, '{', '{"a":1}', '[{"x":1}]', '[{"key":"a","slug":"a","name":"A","qty":-1}]']) expect(parseCart(raw)).toEqual([]);
    const good: CartLine[] = addItem([], foam('1 inch'));
    expect(parseCart(JSON.stringify(good))).toEqual(good);
  });
});
