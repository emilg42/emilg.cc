/**
 * npm run photos: makes pictures ready for the site.
 *   - where (and when, and with what) a photo was taken is removed
 *   - HEIC, the iPhone's format, becomes JPEG, also where the text names it
 *   - in the projects' folders, what is larger than 2400px is made smaller
 * Pictures that are fine stay untouched. Whatever is changed stays as it was in
 * originals/, which is not in git.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative } from 'node:path';
import sharp from 'sharp';
import { findPictures, isHeic, problemWith, projects } from '../src/lib/photos.js';

const MAX = 2400;
const quality = { jpeg: { quality: 88, mozjpeg: true }, webp: { quality: 90 }, heif: { quality: 70, compression: 'av1' } };

const inProject = (path) => path.startsWith(projects);
const size = (bytes) => (bytes < 1e6 ? `${Math.round(bytes / 1e3)} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

const isLarge = async (path) => {
  if (!inProject(path) || isHeic(path)) return false;
  const { width, height } = await sharp(path).metadata();
  return Math.max(width, height) > MAX;
};

// under a name that is free: cover.jpg, cover-2.jpg, …
const keepOriginal = (path) => {
  const folder = join('originals', relative(inProject(path) ? projects : '.', dirname(path)));
  const ending = extname(path);
  const name = basename(path, ending);
  let target = join(folder, name + ending);
  for (let n = 2; existsSync(target); n++) target = join(folder, `${name}-${n}${ending}`);
  mkdirSync(folder, { recursive: true });
  renameSync(path, target);
};

// in the texts next to a picture that has a new name
const renameInTexts = (folder, from, to) => {
  for (const name of readdirSync(folder).filter((name) => name.endsWith('.md'))) {
    const text = readFileSync(join(folder, name), 'utf8');
    const renamed = text.replaceAll(from, to).replaceAll(encodeURI(from), encodeURI(to));
    if (renamed !== text) writeFileSync(join(folder, name), renamed);
  }
};

const clean = async (path) => {
  const target = isHeic(path) ? path.replace(/\.\w+$/, '.jpg') : path;
  if (target !== path && existsSync(target)) throw new Error(`there is a ${basename(target)} already, rename one of the two`);

  // macOS reads HEIC; the JPEG it makes of it is only a step in between
  const step = `${path}.step.jpg`;
  try {
    if (target !== path) {
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '100', path, '--out', step], { stdio: 'pipe' });
    }
    const source = readFileSync(target === path ? path : step);
    const { format, autoOrient } = await sharp(source).metadata();
    const picture = sharp(source).autoOrient();
    if (inProject(path)) picture.resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true });
    const { data, info } = await picture.toFormat(format, quality[format]).toBuffer({ resolveWithObject: true });

    const before = statSync(path).size;
    keepOriginal(path);
    writeFileSync(target, data, { flag: 'wx' });
    if (target !== path) renameInTexts(dirname(path), basename(path), basename(target));

    const smaller = info.width < autoOrient.width ? ` → ${info.width} × ${info.height}` : '';
    console.log(`${path}${target === path ? '' : ` → ${basename(target)}`}`);
    console.log(`  ${autoOrient.width} × ${autoOrient.height}${smaller}, ${size(before)} → ${size(data.length)}`);
  } finally {
    rmSync(step, { force: true });
  }
};

let cleaned = 0;
let failed = 0;
for (const path of findPictures()) {
  try {
    if (!(await problemWith(path)) && !(await isLarge(path))) continue;
    await clean(path);
    cleaned++;
  } catch (error) {
    console.error(`${path}\n  left as it is: ${error.message.trim()}`);
    failed++;
  }
}

if (cleaned) console.log(`\n${cleaned} cleaned. The originals are in originals/, which is not in git.`);
if (failed) console.error(`\n${failed} not cleaned, see above.`);
if (!cleaned && !failed) console.log('All pictures are fine.');
process.exitCode = failed ? 1 : 0;
