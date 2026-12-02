/**
 * The address in the imprint. Street and postcode are not in the repository: the
 * texts in src/content/legal/ only say {IMPRINT_STREET} and {IMPRINT_POSTCODE}.
 * The values come from the environment (on GitHub from the repository's secrets,
 * see deploy.yml) or on this computer from .env. A build without them stops, so
 * the imprint never goes online without its address; in dev the names stay.
 */
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

// what the values look like, in case one is mixed up with the other
const looks = {
  IMPRINT_STREET: /^\p{L}[^<>&{}]*\d[^<>&{}]*$/u, // a name and a number
  IMPRINT_POSTCODE: /^\d{5}$/,
};

export const fillIn = (html) =>
  html.replace(/\{(IMPRINT_[A-Z]+)\}/g, (placeholder, name) => {
    const value = process.env[name]?.trim() ?? '';
    if (looks[name]?.test(value)) return value;
    if (import.meta.env.DEV) return placeholder;
    throw new Error(`${name} is ${value ? 'not what it should be' : 'missing'}: the imprint needs its address, see README.md`);
  });
