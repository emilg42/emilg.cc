/**
 * Demo only: the site's own collections, read from src/content/, so the site's
 * pages can be shown here. They are read anew at every start, as Astro would not
 * notice a change in the site's config.
 */
import { glob } from 'astro/loaders';
import { collections as site } from '../src/content.config.js';

// a folder per project, with the German text next to the English one
const folders = {
  projects: { pattern: '*/index.md', base: '../src/content/projects' },
  german: { pattern: '*/index.de.md', base: '../src/content/projects', generateId: ({ entry }) => entry.split('/')[0] },
};

const read = (name) => {
  const files = glob(folders[name] ?? { pattern: '*.md', base: `../src/content/${name}` });
  return {
    ...files,
    load: (context) => {
      context.store.clear();
      return files.load(context);
    },
  };
};

export const collections = Object.fromEntries(
  Object.entries(site).map(([name, collection]) => [name, { ...collection, loader: read(name) }]),
);
