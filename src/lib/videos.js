/**
 * Videos next to a project's text, written like pictures (lib/markdown.js), are
 * served from the project's address: src/content/projects/pathvl/maze.mp4 as
 * /projects/pathvl/maze.mp4. In dev straight from the folder, in a build copied
 * next to the page, only for pages that are built (so not for drafts).
 */
import { copyFileSync, createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// wherever the server was started (the demo starts in demo/)
export const projects = fileURLToPath(new URL('../content/projects', import.meta.url));

export const isVideo = (name) => /\.mp4$/i.test(name);

// width and height as shown, from the header of the first track with a picture (tkhd);
// a phone's upright video is stored lying, with a turn in its matrix
export const videoSize = (path) => {
  const data = readFileSync(path);
  for (let at = data.indexOf('tkhd'); at !== -1; at = data.indexOf('tkhd', at + 4)) {
    const box = at + 4;
    const size = box + (data[box] === 1 ? 88 : 76);
    if (size + 8 > data.length) break;
    const width = data.readUInt32BE(size) / 65536;
    const height = data.readUInt32BE(size + 4) / 65536;
    if (!width || !height) continue;
    const turned = data.readInt32BE(size - 36) === 0 && data.readInt32BE(size - 32) !== 0;
    return turned ? { width: height, height: width } : { width, height };
  }
  throw new Error(`${path} has no picture`);
};

// in dev, in parts as browsers ask for them (Safari plays nothing otherwise)
const serve = (request, response, next) => {
  let address;
  try {
    address = decodeURIComponent(request.url.split(/[?#]/)[0]);
  } catch {
    return next();
  }
  const [, folder, name] = address.match(/^\/projects\/([\w-]+)\/(\w[\w .-]*)$/) ?? [];
  const path = name && isVideo(name) && join(projects, folder, name);
  if (!path || !existsSync(path)) return next();

  const { size } = statSync(path);
  const [asked, from, to] = request.headers.range?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  const start = from ? Number(from) : to ? Math.max(0, size - Number(to)) : 0;
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (asked && start > end) {
    response.writeHead(416, { 'Content-Range': `bytes */${size}` });
    return response.end();
  }
  response.writeHead(asked ? 206 : 200, {
    'Content-Type': 'video/mp4',
    'Content-Length': end - start + 1,
    'Accept-Ranges': 'bytes',
    ...(asked && { 'Content-Range': `bytes ${start}-${end}/${size}` }),
  });
  if (request.method === 'HEAD') return response.end();
  createReadStream(path, { start, end }).pipe(response);
};

const copy = ({ dir }) => {
  for (const folder of readdirSync(projects)) {
    const built = [`projects/${folder}/index.html`, `projects/${folder}.html`].some((page) => existsSync(new URL(page, dir)));
    if (!built) continue;
    const target = new URL(`projects/${folder}/`, dir);
    mkdirSync(target, { recursive: true });
    for (const name of readdirSync(join(projects, folder)).filter(isVideo)) copyFileSync(join(projects, folder, name), new URL(name, target));
  }
};

// for astro.config.mjs
export default () => ({
  name: 'videos',
  hooks: {
    'astro:server:setup': ({ server }) => server.middlewares.use(serve),
    'astro:build:done': copy,
  },
});
