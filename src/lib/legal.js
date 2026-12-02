/**
 * The legal pages: one Markdown file per page and language in src/content/legal/,
 * drafts only in dev. The footer links to those in the language of the page.
 */
import { getCollection } from 'astro:content';

// the imprint, then privacy; in every language or in one
export const getLegal = async (lang) =>
  (await getCollection('legal', ({ data }) => (import.meta.env.DEV || !data.draft) && (!lang || data.lang === lang))).sort((a, b) =>
    a.data.page.localeCompare(b.data.page),
  );

// the legal page at an address, if it is one, and the same page in the other language
export const getLegalAt = async (pathname) => {
  const entries = await getLegal();
  const here = entries.find(({ id }) => id === pathname.replaceAll('/', ''));
  const other = here && entries.find(({ data }) => data.page === here.data.page && data.lang !== here.data.lang);
  return { here, other };
};
