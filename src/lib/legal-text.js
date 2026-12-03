/**
 * Takes a legal text apart, so its sections can be set one by one. From the
 * rendered Markdown:
 *   - every h2 starts a section
 *   - a list whose items all start with a bold label becomes a list of facts (dl);
 *     in any other list the article of the law after an item is marked
 *   - {count-switch} divides a section: the switch comes in between
 */
import { fillIn } from './address.js';

// no line breaks inside “Art. 77 DSGVO”, “§ 25”, “CA 94107”, “91522 Ansbach”, “IP-Adresse” or “EU-US”
export const keep = (html) =>
  html
    .replace(/(§|\b(?:Art|Abs|Nr|lit|no)\.) (?=[\w(])/g, '$1&nbsp;')
    .replace(/(Art\.&nbsp;\d+) (?=DSGVO|GDPR)/g, '$1&nbsp;')
    .replace(/\b([A-Z]{2}) (?=\d{5}\b)/g, '$1&nbsp;')
    .replace(/\b(\d{5}) (?=[A-Z][a-z])/g, '$1&nbsp;')
    .replace(/\b(?:IP-Adresse|E-Mail|EU-US|EU-Standardvertragsklauseln)\b/g, '<span class="whole">$&</span>');

const facts = (html) =>
  html.replace(/<ul>([\s\S]*?)<\/ul>/g, (list, inner) => {
    const items = [...inner.matchAll(/<li>\s*([\s\S]*?)\s*<\/li>/g)].map(([, item]) =>
      item.match(/^(<p>)?<strong>(.+?):<\/strong>\s*([\s\S]*)$/),
    );
    if (items.some((item) => !item)) return list.replace(/ (\(Art\.[^<]+?\))(?=<\/li>)/g, ' <span class="art">$1</span>');
    const rows = items.map(([, p = '', label, text]) => `<div><dt>${label}</dt><dd>${p}${text}</dd></div>`);
    return `<dl class="facts">${rows.join('')}</dl>`;
  });

// [{ id, title, text, rest }]: rest is what follows the switch, if there is one
export const sectionsOf = (html) =>
  [...fillIn(html).matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2 |$)/g)].map(([, id, title, body]) => {
    const [text, rest] = keep(facts(body)).split('<p>{count-switch}</p>');
    return { id, title: keep(title), text, rest };
  });
