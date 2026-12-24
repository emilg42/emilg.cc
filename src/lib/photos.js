/**
 * Phones write the place into every photo they take, and this repository is public.
 * So a build stops when a picture still says where it was taken, and in dev the
 * message takes the place of the pages. "npm run photos" (scripts/photos.js) cleans
 * them, and makes JPEGs of HEIC photos, which browsers can't show.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

// where the projects are, and everywhere else pictures could be
export const projects = join('src', 'content', 'projects');
const places = ['src', 'public', 'demo'];

const isPicture = (name) => /\.(jpe?g|png|webp|avif|tiff?|hei[cf])$/i.test(name);
export const isHeic = (name) => /\.hei[cf]$/i.test(name);

// every picture in the repository
export const findPictures = () =>
  places.flatMap((place) => {
    try {
      const names = readdirSync(place, { recursive: true }).filter(isPicture);
      return names.map((name) => join(place, name)).sort();
    } catch {
      return [];
    }
  });

// EXIF keeps the place in a part of its own (tag 0x8825), as latitude (2) and longitude (4)
const exifHasPlace = (exif) => {
  const tiff = exif.subarray(exif.toString('latin1', 0, 4) === 'Exif' ? 6 : 0);
  const little = tiff.toString('latin1', 0, 2) === 'II';
  const short = (at) => (little ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at));
  const long = (at) => (little ? tiff.readUInt32LE(at) : tiff.readUInt32BE(at));
  const tags = (at) => Array.from({ length: short(at) }, (_, i) => at + 2 + i * 12);
  const gps = tags(long(4)).find((at) => short(at) === 0x8825);
  return gps !== undefined && tags(long(gps + 8)).some((at) => [2, 4].includes(short(at)));
};

export const saysWhere = async (path) => {
  const { exif, xmp, format } = await sharp(path).metadata();
  if (/GPSL(at|ong)itude/i.test(xmp?.toString('latin1') ?? '')) return true;
  const block = format === 'tiff' ? readFileSync(path) : exif;
  try {
    return Boolean(block) && exifHasPlace(block);
  } catch {
    return true; // unreadable, so better safe
  }
};

// what is wrong with a picture, if anything; remembered until the file changes
const known = new Map();
export const problemWith = async (path) => {
  if (isHeic(path)) return 'is a HEIC photo, which browsers can’t show';
  const { mtimeMs, size } = statSync(path);
  const version = `${mtimeMs} ${size}`;
  if (known.get(path)?.version !== version) {
    const problem = (await saysWhere(path).catch(() => false)) ? 'says where it was taken' : '';
    known.set(path, { version, problem });
  }
  return known.get(path).problem;
};

const check = async () => {
  const problems = [];
  for (const path of findPictures()) {
    const problem = await problemWith(path);
    if (problem) problems.push(`  ${path} ${problem}`);
  }
  if (!problems.length) return;
  throw new Error(['These pictures can’t go online like this:', ...problems, 'Run “npm run photos”, it cleans them. Don’t commit them before.'].join('\n'));
};

// for astro.config.mjs
export default () => ({
  name: 'photos',
  hooks: {
    'astro:build:start': check,
    'astro:server:setup': ({ server }) => {
      server.middlewares.use((request, response, next) => {
        if (!request.headers.accept?.includes('text/html')) return next();
        check().then(() => next(), next);
      });
    },
  },
});
