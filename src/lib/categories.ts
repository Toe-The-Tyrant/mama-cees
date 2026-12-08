export const CATEGORIES = [
  { slug: 'building-roofing', label: 'Building & roofing' },
  { slug: 'painting-finishing', label: 'Painting & finishing' },
  { slug: 'upholstery', label: 'Upholstery' },
  { slug: 'doors-locks', label: 'Doors & locks' },
  { slug: 'windows-glass', label: 'Windows & glass' },
  { slug: 'hand-tools', label: 'Hand tools' },
  { slug: 'power-tools', label: 'Drilling, sanding & heating' },
  { slug: 'digging-carrying', label: 'Digging & carrying' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}
