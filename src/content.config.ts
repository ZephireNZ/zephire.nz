import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  // Files are named YYYY-MM-DD-slug.md; the date and URL are derived from that.
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    // Set to false to keep a draft out of production builds (it still shows in `npm run dev`).
    published: z.boolean().default(true),
    // Optional override for the summary shown in the archive, RSS and link previews.
    excerpt: z.string().optional(),
  }),
});

export const collections = { posts };
