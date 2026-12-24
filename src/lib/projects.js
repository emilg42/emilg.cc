/**
 * Helpers for the projects collection.
 */
import { getCollection, getEntry } from 'astro:content';

// newest first, then by name
export const byDate = (a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id);

// projects and articles, newest first; drafts only in dev
export const getEntries = async () => {
  const entries = await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft);
  const wrong = entries.find(({ data }) => data.mistake);
  if (wrong) throw new Error(wrong.data.mistake);
  return entries.sort(byDate);
};

// a project's text in German (index.de.md), if it has one
export const getGerman = async (id) => {
  const entry = await getEntry('german', id);
  if (entry?.data.mistake) throw new Error(entry.data.mistake);
  return entry;
};

// the projects shown on the start page, newest first; those with a number go to that place
export const getFeatured = async () => {
  const featured = (await getEntries()).filter(({ data }) => data.featured);
  const list = featured.filter(({ data }) => data.featured === true);
  const placed = featured.filter(({ data }) => data.featured !== true).sort((a, b) => a.data.featured - b.data.featured);
  placed.forEach((entry) => list.splice(entry.data.featured - 1, 0, entry));
  return list;
};

// every tag in use, alphabetically
export const tagsOf = (entries) => [...new Set(entries.flatMap((entry) => entry.data.tags))].sort((a, b) => a.localeCompare(b));

// about 200 words a minute, code included
export const readingTime = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

// Sep 14, 2019, or Sep 2019, or 2019: as much as is known (in German 14. Sept. 2019)
export const formatDate = (date, lang = 'en') => {
  const [, month, day] = date.split('-');
  return new Date(date).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-US', {
    month: month && 'short',
    day: day && 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};
