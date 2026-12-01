/**
 * Helpers for the projects collection.
 */
import { getCollection } from 'astro:content';

// projects and articles, newest first; drafts only in dev
export const getEntries = async () =>
  (await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => b.data.date - a.data.date,
  );

// the projects shown on the start page, in their set order
export const getFeatured = async () =>
  (await getEntries()).filter((entry) => entry.data.featured).sort((a, b) => a.data.featured - b.data.featured);

// every tag in use, alphabetically
export const tagsOf = (entries) => [...new Set(entries.flatMap((entry) => entry.data.tags))].sort((a, b) => a.localeCompare(b));

// about 200 words a minute, code included
export const readingTime = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

export const formatDate = (date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const isoDate = (date) => date.toISOString().slice(0, 10);

// the CV the photo on the start page opens: a file in public/ (public/cv.pdf) or a full address
export const cv = '/cv.pdf';

// the LinkedIn profile the side link opens. Placeholder: put the profile's address here
export const linkedin = 'https://www.linkedin.com/';
