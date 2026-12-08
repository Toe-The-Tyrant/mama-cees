import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { CATEGORY_SLUGS } from './lib/categories';

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      category: z.enum(CATEGORY_SLUGS),
      main: z.boolean().default(false),
      description: z.string().optional(),
      options: z.array(z.string()).default([]),
      image: image().optional(),
      order: z.number().default(100),
    }),
});

export const collections = { products };
