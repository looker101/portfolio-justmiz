import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per artwork in src/content/art/, edited from the panel ("Artworks").
// Optional fields are nullish: the panel may save empty values as null.
const art = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/art' }),
  schema: z.object({
    title: z.string(),
    image: z.string(),
    alt: z.string(),
    description: z.string(),
    character: z.string().nullish(),
    series: z.string().nullish(),
    tags: z.array(z.string()).nullish(),
    featured: z.boolean().nullish(),
    order: z.number().nullish(),
  }),
});

export const collections = { art };
