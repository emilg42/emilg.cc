/**
 * Projects (and now and then an article), one Markdown file each in
 * src/content/projects/. Drafts only show in dev.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['project', 'article']).default('project'),
    tags: z.array(z.string()).default([]),
    repo: z.string().url().optional(),
    lang: z.string().optional(),
    stars: z.number().optional(),
    art: z.enum(['events', 'menu', 'tiles', 'pong']).optional(), // drawing on the start page
    featured: z.number().optional(), // position on the start page
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects };
