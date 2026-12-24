import { defineConfig } from 'astro/config';
import { image, markdown } from './src/lib/markdown.js';
import photos from './src/lib/photos.js';
import videos from './src/lib/videos.js';

export default defineConfig({
  site: 'https://emilg.cc',
  image,
  markdown,
  integrations: [photos(), videos()],
  // the built scripts keep their licence comments, which a minified build drops otherwise:
  // the 404 page's glyph field is MIT code (src/lib/glyph-wind.js)
  vite: { build: { rolldownOptions: { output: { comments: { legal: true } } } } },
});
