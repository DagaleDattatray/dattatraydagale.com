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
    topic: z.enum(['data', 'automation', 'money', 'career', 'online']),
    related: z.array(z.string()).default([]), // links to show first under "What to see next"
    draft: z.boolean().default(false),
  }),
});

// One file per automation. `code` is the name of a file in src/examples.
const automations = defineCollection({
  loader: glob({ pattern: ['automations/[^_]*.md', 'drafts/automations/[^_]*.md'], base: './src/content', generateId: ({ entry }) => entry.replace(/^.*\//, '').replace(/\.md$/, '') }),
  schema: z.object({
    number: z.number().int(),
    title: z.string(),
    description: z.string(),
    cover: z.string().optional(),
    date: z.coerce.date(),
    tool: z.string(),
    pattern: z.enum(['clock', 'approve', 'split']),
    needs: z.string(),
    steps: z.array(z.tuple([z.string(), z.string()])).length(4),
    code: z.string().optional(),
    related: z.array(z.string()).default([]), // links to show first under "What to see next"
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles, automations };
