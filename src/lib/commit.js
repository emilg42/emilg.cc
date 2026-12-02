/**
 * The commit the site is built from, for the footer. Read from git during the
 * build (GitHub Actions checks the repository out, so it works there too);
 * without git the link leads to the repository.
 */
import { execSync } from 'node:child_process';

const repo = 'https://github.com/emilg42/emilg.cc';

const hash = (() => {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
})();

export const commit = { name: hash || 'source', url: hash ? `${repo}/commit/${hash}` : repo };
