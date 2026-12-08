import { describe, it, expect } from 'vitest';
import { normalizePhone, whatsappUrl, telUrl } from '../src/lib/contact';

describe('normalizePhone', () => {
  it.each(['0549194562', '054 919 4562', '+233 54-919-4562', '233549194562'])(
    'normalizes %s',
    (raw) => expect(normalizePhone(raw)).toBe('233549194562'),
  );
});

describe('normalizePhone odd formats', () => {
  it.each(['+233 054 919 4562', '+233 (0)54 919 4562', '00233549194562', '549194562', '054 919 4562 / 020 123 4567'])(
    'normalizes %s',
    (raw) => expect(normalizePhone(raw)).toBe('233549194562'),
  );
  it('rejects a number that is not a Ghana mobile', () => {
    expect(() => normalizePhone('12345')).toThrow(/phone/i);
  });
});

describe('whatsappUrl', () => {
  it('pre-fills the item, encoding special characters', () => {
    expect(whatsappUrl('0549194562', 'Mama Cees', '¾-inch plywood')).toBe(
      'https://wa.me/233549194562?text=' +
        encodeURIComponent("Hi Mama Cees, I'm interested in ¾-inch plywood"),
    );
  });
  it('uses a general message with no item', () => {
    expect(whatsappUrl('0549194562', 'Mama Cees')).toBe(
      'https://wa.me/233549194562?text=' +
        encodeURIComponent("Hi Mama Cees, I'd like to ask about your products"),
    );
  });
});

describe('telUrl', () => {
  it('builds an international tel link', () => {
    expect(telUrl('054 919 4562')).toBe('tel:+233549194562');
  });
});
