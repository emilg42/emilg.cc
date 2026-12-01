import { defineConfig } from 'astro/config';
import codeTheme from './src/lib/code-theme.js';

export default defineConfig({
  site: 'https://emilg.cc',
  markdown: {
    shikiConfig: { theme: codeTheme },
  },
});
