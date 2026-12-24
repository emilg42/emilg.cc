import { defineConfig } from 'astro/config';
import { image, markdown } from '../src/lib/markdown.js';
import videos from '../src/lib/videos.js';

// Side-by-side previews of design proposals (npm run demo).
// Separate from the site: nothing in demo/ is built or deployed.
export default defineConfig({
  srcDir: '.',
  publicDir: '../public',
  server: { port: 4400 },
  devToolbar: { enabled: false },
  image,
  markdown,
  integrations: [videos()],
});
