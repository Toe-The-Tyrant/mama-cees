import { describe, it, expect } from 'vitest';
import { getShop, localBusinessJsonLd } from '../src/lib/shop';
import { CATEGORIES } from '../src/lib/categories';

describe('localBusinessJsonLd', () => {
  const ld = localBusinessJsonLd(getShop(), 'https://example.github.io/mama-cees/') as any;
  it('describes a hardware store with phone and hours', () => {
    expect(ld['@type']).toBe('HardwareStore');
    expect(ld.name).toBe('Mama Cees');
    expect(ld.telephone).toBe('+233549194562');
    expect(ld.openingHoursSpecification[0]).toMatchObject({ opens: '07:00', closes: '18:00' });
    expect(ld.openingHoursSpecification[0].dayOfWeek).toHaveLength(6);
    expect(ld.address.addressLocality).toBe('Tepa');
  });
  it('shop name flows from settings', () => {
    const renamed = localBusinessJsonLd({ ...getShop(), name: 'Test Shop' }, 'https://x/') as any;
    expect(renamed.name).toBe('Test Shop');
  });
});

describe('CATEGORIES', () => {
  it('matches the agreed categories in order', () => {
    expect(CATEGORIES.map((c) => c.slug)).toEqual([
      'building-roofing', 'painting-finishing', 'upholstery', 'doors-locks',
      'windows-glass', 'hand-tools', 'power-tools', 'digging-carrying',
    ]);
    expect(CATEGORIES.find((c) => c.slug === 'power-tools')!.label).toBe('Drilling, sanding & heating');
  });
});
