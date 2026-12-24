/**
 * Projects (and now and then an article), a folder each in src/content/projects/
 * with the text in index.md and its pictures next to it, and the legal pages in
 * src/content/legal/. Drafts only show in dev. How to add a project: README.md.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// A mistake in the facts stops a build. In dev Astro only writes it into the terminal and
// goes on showing the page as it was; so there it is kept, and getEntries shows it
const showMistakes = (loader) => ({
  ...loader,
  load: (context) =>
    loader.load({
      ...context,
      parseData: (entry) =>
        context.parseData(entry).catch((error) => {
          if (!context.watcher) throw error;
          const [, ...what] = error.message.replaceAll('*', '').split('\n').filter((line) => line.trim());
          return { mistake: `${entry.filePath ?? `${entry.id}/index.md`}\n${what.join('\n').replace(/^  : /gm, '  ')}` };
        }),
    }),
});

// kept as written, so a day does not have to be known: 2019, 2019-09 or 2019-09-14
const date = z
  .union([z.date(), z.number(), z.string()], { error: 'is missing' })
  .transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : String(value)))
  .refine((value) => /^\d{4}(-(0[1-9]|1[0-2])(-\d\d)?)?$/.test(value), 'has to look like 2019, 2019-09 or 2019-09-14');

// a misspelled name is an error, so nothing is left out unnoticed
const projects = defineCollection({
  loader: showMistakes(glob({ pattern: '*/index.md', base: './src/content/projects' })),
  schema: ({ image }) =>
    z
      .strictObject({
        title: z.string(),
        description: z.string(),
        date,
        kind: z.enum(['project', 'article']).default('project'),
        tags: z.array(z.string()).default([]),
        // on the start page, newest first; a number is its place there
        featured: z.union([z.boolean(), z.int().positive()], { error: 'has to be true, or its place on the start page (1, 2, …)' }).default(false),
        // its picture there, one or one per theme
        cover: z
          .union([image(), z.strictObject({ dark: image(), light: image() })], { error: 'has to be ./cover.jpg or { dark: ./a.jpg, light: ./b.jpg }' })
          .optional(),
        art: z.enum(['events', 'menu', 'tiles', 'pong']).optional(), // or a drawing from Art.astro
        repo: z.string().url().optional(),
        lang: z.string().optional(),
        stars: z.number().optional(),
        draft: z.boolean().default(false),
      })
      .refine(({ featured, cover, art }) => !featured || cover || art, {
        path: ['cover'],
        message: 'a featured project needs a picture (cover: ./cover.jpg)',
      }),
});

// a project's text in German, index.de.md next to index.md; the language key switches
// between the two. Everything but the title and the description comes from index.md
const german = defineCollection({
  loader: showMistakes(glob({ pattern: '*/index.de.md', base: './src/content/projects', generateId: ({ entry }) => entry.split('/')[0] })),
  schema: z.strictObject({
    title: z.string().optional(), // if it is not the same
    description: z.string(),
  }),
});

const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(), // short, for the footer
    heading: z.string().optional(), // over the page, if it is not the title
    lang: z.enum(['en', 'de']),
    page: z.enum(['imprint', 'privacy']), // which page it is, the same in both languages
    updated: z.string().optional(),
    lead: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, german, legal };
