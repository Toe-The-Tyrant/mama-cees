import data from '../data/shop.json';
import { normalizePhone } from './contact';

export type Shop = typeof data;

export function getShop(): Shop {
  return data;
}

export function localBusinessJsonLd(shop: Shop, siteUrl: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'HardwareStore',
    name: shop.name,
    description: `${shop.tagline} at ${shop.location}, ${shop.town}.`,
    url: siteUrl,
    telephone: `+${normalizePhone(shop.phone)}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: shop.location,
      addressLocality: shop.town,
      addressRegion: shop.region,
      addressCountry: shop.country,
    },
    hasMap: shop.mapUrl,
    openingHoursSpecification: shop.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
  };
}
