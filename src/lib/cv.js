/**
 * The link to the CV (links.cv in content.js), from the photo in the hero and from about
 * me. A file in public/ has to be there before the built site links to it, so nothing
 * leads nowhere; while developing the link always shows, so it can be seen.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { links } from '../content.js';

const href = links.cv;
const local = href?.startsWith('/');

export const cv = {
  href,
  ready: Boolean(href) && (!local || import.meta.env.DEV || existsSync(join(process.cwd(), 'public', href))),
  // what the file tabs say
  label: local ? href.split('/').pop() : 'cv',
};
