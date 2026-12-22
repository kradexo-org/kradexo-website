// public/ ke pages (home calculators, JSON Formatter, Bagh Chal) doosri jagah se bante hain. Unme jo SEO tags kam hain
// (twitter title/image, breadcrumb) yahan jod diye jaate hain. Dobara chalane se kuch dobara nahi judta.
// JSON Formatter copy karne (copy-formatter.mjs) ke baad ye chalana: node scripts/seo-patch-static.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const pub = resolve(import.meta.dirname, '..', 'public');
const SITE = 'https://kradexo.com';
const TOPIC = { home: ['Home projects', '/home'], developer: ['Developer tools', '/developer'], games: ['Games', '/games'] };
const files = [];
for (const dir of ['home', 'developer']) for (const f of readdirSync(join(pub, dir))) if (f.endsWith('.html')) files.push([dir, f]);
files.push(['games', 'bagh-chal.html']);

let changed = 0;
for (const [dir, f] of files) {
  const p = join(pub, dir, f);
  let h = readFileSync(p, 'utf8');
  const meta = (re) => (re.exec(h) || [])[1];
  const title = meta(/<meta property="og:title" content="([^"]*)"/);
  const desc = meta(/<meta property="og:description" content="([^"]*)"/);
  const image = meta(/<meta property="og:image" content="([^"]*)"/);
  let add = '';
  if (title && !/name="twitter:title"/.test(h)) add += `<meta name="twitter:title" content="${title}">\n`;
  if (desc && !/name="twitter:description"/.test(h)) add += `<meta name="twitter:description" content="${desc}">\n`;
  if (image && !/name="twitter:image"/.test(h)) add += `<meta name="twitter:image" content="${image}">\n`;
  if (!/"BreadcrumbList"/.test(h)) {
    const name = (meta(/<h1[^>]*>([^<]*)/) || title || '').trim();
    const [tname, thref] = TOPIC[dir];
    const url = meta(/<link rel="canonical" href="([^"]*)"/) || `${SITE}/${dir}/${f.replace('.html', '')}`;
    const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: tname, item: SITE + thref },
      { '@type': 'ListItem', position: 3, name, item: url },
    ] };
    add += `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`;
  }
  if (add) { h = h.replace('</head>', () => add + '</head>'); writeFileSync(p, h); changed++; }
}
console.log(`${changed} static pages patched, ${files.length - changed} already fine`);
