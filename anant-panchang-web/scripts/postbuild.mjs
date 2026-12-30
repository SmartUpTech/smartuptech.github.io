// After `astro build`: writes sitemap.xml (every indexable page, with hreflang alternates) into dist/.
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE = 'https://smartuptech.in/anant-panchang-web';
const dist = new URL('../dist/', import.meta.url).pathname;
const LANGS = ['hi', 'en', 'mr', 'gu'];
const urls = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (!name.startsWith('.')) walk(p); continue; }
    if (name !== 'index.html') continue;
    const rel = relative(dist, dir).split(sep).join('/');
    const html = readFileSync(p, 'utf8');
    if (/<meta name="robots" content="noindex/.test(html)) continue;
    urls.push(rel === '' ? '' : rel + '/');
  }
})(dist);
const lastmod = new Date().toISOString().slice(0, 10);
const body = urls.filter((u) => u !== '').sort().map((u) => {
  const m = u.match(/^(hi|en|mr|gu)\/(.*)$/);
  const alts = m ? LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}/${l}/${m[2]}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/hi/${m[2]}"/>` : '';
  return `<url><loc>${SITE}/${u}</loc><lastmod>${lastmod}</lastmod>${alts}</url>`;
}).join('\n');
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`);
console.log('sitemap.xml:', urls.length, 'urls');

// External links (anything outside this web app) open in a new tab, so visitors never leave the site. The browser script
// does the same for links it draws itself (src/client/main.ts, markExternal).
let changed = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!name.endsWith('.html')) continue;
    const html = readFileSync(p, 'utf8');
    const out = html.replace(/<a\b([^>]*?)\shref="(https?:\/\/[^"]+)"([^>]*)>/g, (all, before, url, after) => {
      if (url.startsWith(SITE + '/') || /\starget=/.test(before + after)) return all;
      const rest = (before + after).replace(/\srel="[^"]*"/, '');
      return `<a${rest} href="${url}" target="_blank" rel="noopener noreferrer">`;
    });
    if (out !== html) { writeFileSync(p, out); changed++; }
  }
})(dist);
console.log('external links opened in a new tab on', changed, 'pages');
