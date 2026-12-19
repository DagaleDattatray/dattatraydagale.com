import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  // Files that start with _ (such as _template.md) are ignored.
  // The drafts folder is never uploaded. An article keeps the same address when it moves to the articles folder.
  loader: glob({ pattern: ['articles/[^_]*.md', 'drafts/[^_]*.md'], base: './src/content', generateId: ({ entry }) => entry.replace(/^.*\//, '').replace(/\.md$/, '') }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    cover: z.string().optional(), // a shorter headline for the thumbnail
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.enum(['data', 'money', 'career', 'online']),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
