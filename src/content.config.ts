import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { CATEGORY_SLUGS } from './lib/categories';

// The admin page may save a cleared field as null or "": treat both as "not set".
const blank = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === null || v === '' ? undefined : v), schema);

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      category: z.enum(CATEGORY_SLUGS),
      main: blank(z.boolean().default(false)),
      description: blank(z.string().optional()),
      options: blank(z.array(z.string()).default([])),
      image: blank(image().optional()),
      order: blank(z.coerce.number().default(100)),
    }),
});

export const collections = { products };
