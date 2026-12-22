import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.date(),
    description: z.string().optional(),
    /** Public path to a wide banner image, e.g. `/blog/my-post.jpg` (served from `public/`). */
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    /** Show the social icon links under the post body. */
    socialLinks: z.boolean().default(false),
  }),
});

export const collections = { blog };
