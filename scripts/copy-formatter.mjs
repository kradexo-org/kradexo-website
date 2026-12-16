// JSON Formatter doosre repo mein banta hai. Wahan `npm run build`, phir yahan:
//   node scripts/copy-formatter.mjs
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const dist = resolve(site, '..', 'json-formatter', 'dist');
const pages = readdirSync(resolve(dist, 'pages', 'developer'));

rmSync(resolve(site, 'public', 'jf'), { recursive: true, force: true });
for (const name of ['assets', 'favicon.svg', 'og-image.png']) cpSync(resolve(dist, name), resolve(site, 'public', 'jf', name), { recursive: true });
cpSync(resolve(dist, 'pages', 'developer'), resolve(site, 'public', 'developer'), { recursive: true });

// Install app: main page par formatter ka apna app, baaki pages par Developer tools app
for (const f of pages) {
  const file = resolve(site, 'public', 'developer', f);
  const key = f === 'json-formatter.html' ? 'tool-json-formatter' : 'developer';
  writeFileSync(file, readFileSync(file, 'utf8').replace('</head>', () => `<link rel="manifest" href="/manifests/${key}.webmanifest"><script src="/install.js" defer></script></head>`));
}

// Sitemap ke liye: main page ITEMS mein hai, baaki yahan
const extra = pages.map(f => `/developer/${f.replace('.html', '')}`).filter(p => p !== '/developer/json-formatter').sort();
writeFileSync(resolve(site, 'lib', 'formatter-pages.json'), JSON.stringify(extra, null, 2) + '\n');
console.log(`copied ${pages.length} JSON Formatter pages`);
