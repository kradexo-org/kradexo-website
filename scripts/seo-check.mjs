// Push se pehle SEO jaanch: built site (out/) ke har page ke tags dekhta hai. Fail hone par exit 1.
// Chalane ke liye: npm run build, phir node scripts/seo-check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = resolve(import.meta.dirname, '..', 'out');
const SITE = 'https://kradexo.com';
if (!existsSync(join(out, 'sitemap.xml'))) { console.error('out/ nahi mila. Pehle npm run build chalao.'); process.exit(1); }

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const fileOf = (u) => { const p = new URL(u).pathname; return p === '/' ? join(out, 'index.html') : join(out, p + '.html'); };
const exists = (path) => { const p = path.split(/[?#]/)[0]; return p === '/' || existsSync(join(out, p + '.html')) || existsSync(join(out, p, 'index.html')) || existsSync(join(out, p)); };

const problems = [];
const titles = new Map(), descs = new Map();
const bad = (u, msg) => problems.push(`${new URL(u).pathname}  ${msg}`);

for (const u of urls) {
  const f = fileOf(u);
  if (!existsSync(f)) { bad(u, 'sitemap mein hai par page file nahi mili'); continue; }
  const h = readFileSync(f, 'utf8');
  const one = (re) => { const m = re.exec(h); return m ? decode(m[1]) : ''; };
  const title = one(/<title>(.*?)<\/title>/s);
  const desc = one(/<meta name="description" content="(.*?)"/s);
  const canon = one(/<link rel="canonical" href="(.*?)"/s);
  const path = new URL(u).pathname;

  if (!title) bad(u, 'title nahi hai'); else if (title.length > 65) bad(u, `title bahut lamba (${title.length}), 65 tak rakho`);
  if (!desc) bad(u, 'meta description nahi hai'); else if (desc.length < 70 || desc.length > 165) bad(u, `description ki lambai ${desc.length}, 70 se 165 ke beech chahiye`);
  if (canon !== (path === '/' ? SITE : SITE + path)) bad(u, `canonical galat: ${canon || 'nahi hai'}`);
  if (/<meta name="robots" content="[^"]*noindex/.test(h)) bad(u, 'noindex laga hai par sitemap mein hai');
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) bad(u, `H1 ${h1} hain, ek hona chahiye`);
  if (!/<html[^>]*\slang="/.test(h)) bad(u, 'html lang nahi hai');
  if (!/<meta name="viewport"/.test(h)) bad(u, 'viewport meta nahi hai');
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image']) if (!new RegExp(`<meta property="${p}" content="[^"]+"`).test(h)) bad(u, `${p} nahi hai`);
  for (const p of ['twitter:card', 'twitter:title', 'twitter:image']) if (!new RegExp(`<meta name="${p}" content="[^"]+"`).test(h)) bad(u, `${p} nahi hai`);

  // Images: alt chahiye
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(m[0])) bad(u, 'img par alt nahi hai');
  // Andar ke links toot-te to nahi
  for (const m of h.matchAll(/<a\b[^>]*\shref="(\/[^"#]*)"/g)) if (!exists(decode(m[1]))) bad(u, `toota hua link ${m[1]}`);
  // Link ka text hona chahiye
  for (const m of h.matchAll(/<a\b[^>]*>(.*?)<\/a>/gs)) { const t = m[1].replace(/<[^>]+>/g, '').trim(); if (!t && !/aria-label=|<img|<svg/.test(m[0])) bad(u, 'bina text ka link'); }

  // Structured data valid JSON ho, aur tool pages par WebApplication + FAQPage ho
  const blocks = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1]);
  const types = [];
  for (const b of blocks) { try { const j = JSON.parse(b); for (const x of Array.isArray(j) ? j : j['@graph'] ?? [j]) types.push(x['@type']); } catch { bad(u, 'structured data ka JSON galat hai'); } }
  if (!types.includes('BreadcrumbList') && path !== '/') bad(u, 'BreadcrumbList structured data nahi hai');
  if (/^\/(developer|business|devotional|text|image|finance|health|home|india|calculators|games|tools)\/[^/]+$/.test(path) && /class="tool-page/.test(h)) {
    if (!types.includes('WebApplication')) bad(u, 'WebApplication structured data nahi hai');
    if (!types.includes('FAQPage')) bad(u, 'FAQPage structured data nahi hai');
  }

  // Dohrao: title aur description har page ka alag
  if (titles.has(title)) bad(u, `title ${titles.get(title)} jaisa hi hai`); else titles.set(title, path);
  if (descs.has(desc)) bad(u, `description ${descs.get(desc)} jaisa hi hai`); else descs.set(desc, path);
}

// robots.txt aur sitemap ka rishta
const robots = existsSync(join(out, 'robots.txt')) ? readFileSync(join(out, 'robots.txt'), 'utf8') : '';
if (!/Sitemap:\s*https:\/\/kradexo\.com\/sitemap\.xml/i.test(robots)) problems.push('robots.txt mein sitemap ka link nahi hai');

console.log(`${urls.length} pages jaanche.`);
if (problems.length) { console.error(`\nSEO mein ${problems.length} dikkat:\n- ` + problems.join('\n- ')); process.exit(1); }
console.log('SEO jaanch: sab theek.');
