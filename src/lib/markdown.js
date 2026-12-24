/**
 * How Markdown is turned into pages. What the texts can have beyond plain Markdown:
 *   ![What it shows](./a.jpg "Caption")      a picture on a line of its own gets a caption
 *   ![…](./a.jpg) ![…](./b.jpg)              several on one line stand side by side, equally high
 *   ![…](./a-dark.png) ![…](./a-light.png)   named like this they are one picture, one file per theme
 *   ![What it shows](./a.mp4 "Caption")      a video (MP4, next to the text) is written like a picture
 *   > [!NOTE]                                a note, as on GitHub (also TIP, IMPORTANT, WARNING, CAUTION)
 *   $g = 9.81\,\mathrm{m/s^2}$               a formula in LaTeX, in the text
 *   $$                                       or on lines of its own
 *   h = \frac{v^2}{2g}
 *   $$
 * Pictures are built in several sizes; wide tables and formulas scroll on their own.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { satteri } from '@astrojs/markdown-satteri';
import katex from 'katex';
import sharp from 'sharp';
import codeTheme from './code-theme.js';
import { isVideo, projects, videoSize } from './videos.js';

// the widths pictures are built in
export const image = { breakpoints: [480, 720, 1080, 1440, 2160] };

// how wide the text is, and how high a picture gets in it (as in Prose.astro)
const COLUMN = 720;
const HEIGHT = 760;

const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const isBlank = (node) => node.type === 'text' && !node.value.trim();
const isPicture = (node) => node.type === 'element' && node.tagName === 'img';

// width by height of a picture, as it is shown, and how wide the file is if it can be made smaller
const measure = async (src, page) => {
  if (isVideo(src)) {
    const { width, height } = videoSize(new URL(basename(src), page));
    return { ratio: width / height, size: { width, height } };
  }
  try {
    const { format, autoOrient } = await sharp(decodeURI(new URL(src, page).pathname)).metadata();
    const ratio = autoOrient.width / autoOrient.height;
    return ['svg', 'gif'].includes(format) ? { ratio } : { ratio, width: autoOrient.width };
  } catch {}
};

// …-dark and …-light: [name without it, theme]
const themeOf = (src) => src.match(/^(.+)-(dark|light)(?=\.\w+$)/)?.slice(1) ?? [];

// Videos are served from the project's address (lib/videos.js). They get it before
// Astro collects the pictures, which would try to make pictures of them
const videoAddresses = {
  name: 'video addresses',
  image(node, context) {
    if (!isVideo(node.url) || URL.canParse(node.url) || node.url.startsWith('/')) return;
    const text = fileURLToPath(context.fileURL);
    const name = decodeURI(node.url).replace(/^\.\//, '');
    if (name.includes('/') || dirname(dirname(text)) !== projects || !existsSync(join(dirname(text), name))) {
      throw new Error(`${relative(join(projects, '..', '..', '..'), text)}: ${node.url} has to be next to a project's text`);
    }
    context.setProperty(node, 'url', `/projects/${basename(dirname(text))}/${encodeURIComponent(name)}`);
  },
};

// a video plays while it is in view (Prose.astro), without sound and over and over;
// #t shows its first picture before, also on iPhones
const video = ({ src, alt }, { width, height }, more) =>
  element('video', {
    ...more,
    src: `${src}#t=0.001`,
    width,
    height,
    ...(alt && { 'aria-label': alt }),
    muted: true,
    loop: true,
    playsinline: true,
    controls: true,
    controlslist: 'nodownload noplaybackrate noremoteplayback',
    disablepictureinpicture: true,
    disableremoteplayback: true,
    preload: 'metadata',
  }, []);

// paragraphs with nothing but pictures become figures
const figures = {
  name: 'figures',
  element: {
    filter: ['p'],
    async visit(node, { fileURL }) {
      const inside = node.children.filter((child) => !isBlank(child));
      if (!inside.length || !inside.every(isPicture)) return;

      // one group per picture, with both files if there is one per theme
      const groups = [];
      for (const { properties: { title, ...properties } } of inside) {
        const [name, theme] = themeOf(properties.src);
        const picture = { title, properties, name, theme, ...(await measure(properties.src, fileURL)) };
        const before = groups.at(-1);
        if (name && before?.length === 1 && before[0].name === name && before[0].theme !== theme) before.push(picture);
        else groups.push([picture]);
      }
      const ratios = groups.map(([{ ratio = 1 }]) => ratio);
      const total = ratios.reduce((sum, ratio) => sum + ratio);

      const figure = (group, i) => {
        const share = ratios[i] / total;
        const full = Math.round(groups.length > 1 ? COLUMN * share : Math.min(COLUMN, HEIGHT * ratios[i]));
        const half = groups.length > 1 ? `(min-width: 561px) ${Math.round(86 * share)}vw, ` : '';
        const pictures = group.map(({ properties, width, size, theme }) => {
          const only = group.length > 1 ? { 'data-only': theme } : {};
          if (size) return video(properties, size, only);
          return element('img', {
            ...properties,
            ...(width && { layout: 'constrained', width: Math.min(width, 2 * full), sizes: `(min-width: 840px) ${full}px, ${half}86vw` }),
            ...only,
          }, []);
        });
        const caption = group.find(({ title }) => title)?.title;
        return element('figure', { style: `--ratio: ${ratios[i].toFixed(4)}` }, [
          ...pictures,
          ...(caption ? [element('figcaption', {}, [text(caption)])] : []),
        ]);
      };
      return groups.length > 1 ? element('div', { className: ['side-by-side'] }, groups.map(figure)) : figure(groups[0], 0);
    },
  },
};

// quotes that start with [!NOTE] become notes
const notes = {
  name: 'notes',
  element: {
    filter: ['blockquote'],
    visit(node) {
      const at = node.children.findIndex((child) => child.type === 'element');
      const first = node.children[at];
      const [, kind, rest] = first?.children[0]?.value?.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*([^]*)$/) ?? [];
      if (!kind) return;
      const label = kind[0] + kind.slice(1).toLowerCase();
      const more = rest || first.children.length > 1;
      return element('div', { className: ['note', kind.toLowerCase()], role: 'note' }, [
        element('p', { className: ['label'] }, [text(label)]),
        ...(more ? [element('p', {}, [text(rest), ...first.children.slice(1)])] : []),
        ...node.children.slice(at + 1),
      ]);
    },
  },
};

const tables = {
  name: 'tables',
  element: {
    filter: ['table'],
    visit: (node, context) => context.wrapNode(node, element('div', { className: ['table'] }, [])),
  },
};

// Formulas are drawn by KaTeX when the page is built; the page only needs its
// stylesheet and fonts (Prose.astro). A formula on lines of its own comes as a
// code element in a pre, and the pre goes with it
const math = {
  name: 'math',
  element: {
    filter: ['pre', 'code'],
    visit(node, context) {
      const code = node.tagName === 'pre' ? node.children.find((child) => child.tagName === 'code') : node;
      const kind = code?.properties?.className?.find((name) => name === 'math-inline' || name === 'math-display');
      if (!kind || (node === code && kind === 'math-display')) return;
      try {
        const html = katex.renderToString(context.textContent(code), { displayMode: kind === 'math-display', throwOnError: true });
        return { type: 'raw', value: html };
      } catch (error) {
        const text = context.fileURL ? relative(join(projects, '..', '..', '..'), fileURLToPath(context.fileURL)) : 'a text';
        throw new Error(`${text}: ${error.message}`);
      }
    },
  },
};

// Astro keeps rendered texts as long as neither they nor the config change. With this
// file's digest in the config, a change in here renders them anew
const version = createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex').slice(0, 8);

export const markdown = {
  processor: satteri({
    features: { math: true },
    mdastPlugins: [videoAddresses],
    hastPlugins: [{ ...figures, name: `figures ${version}` }, notes, tables, math],
  }),
  shikiConfig: { theme: codeTheme },
};
