/**
 * npm run new "Pan/Tilt Camera Head": a folder for a new project, with the text
 * from scripts/project.md as a draft.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const ask = async (question) => {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question(question);
  prompt.close();
  return answer;
};

const title = (process.argv.slice(2).join(' ') || (await ask('What is the project called? '))).trim().replace(/\s+/g, ' ');

// the folder's name is the address: "Würfel-Platine 2.0" → wuerfel-platine-2-0
const umlauts = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };
const slug = title
  .toLowerCase()
  .replace(/[äöüß]/g, (letter) => umlauts[letter])
  .normalize('NFD')
  .replace(/[\p{Diacritic}'’]/gu, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const folder = `src/content/projects/${slug}`;
if (!slug) {
  console.error('A project needs a name: npm run new "Pan/Tilt Camera Head"');
  process.exit(1);
}
if (existsSync(folder)) {
  console.error(`${folder} is already there.`);
  process.exit(1);
}

// quotes only where YAML would read something else into the name
const plain = /^\p{L}[\p{L}\d /.,()+&'’–-]*$/u.test(title) && !/^(true|false|yes|no|on|off|null|y|n)$/i.test(title);
const month = new Date().toISOString().slice(0, 7);
const text = readFileSync(new URL('project.md', import.meta.url), 'utf8')
  .replace('{title}', () => (plain ? title : JSON.stringify(title)))
  .replace('{date}', month);

mkdirSync(folder);
writeFileSync(`${folder}/index.md`, text);

console.log(`
${folder}/index.md

1. Write the text there and put the pictures next to it
2. npm run dev shows it at http://localhost:4321/projects/${slug}
3. npm run photos makes the pictures ready for the site
4. Take out "draft: true", commit and push
`);
