// Roz ek baar chalta hai (build se pehle): data.gov.in se mandi ke records laata hai aur data/mandi/latest.json banata hai.
// Key sirf DATA_GOV_API_KEY environment variable (ya local .env.local) se aati hai. Key kabhi print, log ya file mein nahi likhi jaati.
// Fail hone par purani file rehti hai aur build nahi tootta; naya data purane se zyada puraana ho to use nahi likhte.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { summarise } from './mandi-summary.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'data', 'mandi', 'latest.json');
const RESOURCE = '9ef84268-d588-465a-a308-a864a43d0070';
const BASE = process.env.MANDI_API_BASE || 'https://api.data.gov.in'; // sirf tests mein badla jaata hai
const MIN_ROWS = Number(process.env.MANDI_MIN_ROWS || 1000);
const LIMIT = 1000, MAX_PAGES = 40, PAUSE = Number(process.env.MANDI_PAUSE_MS ?? 1000);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function loadKey() {
  if (process.env.DATA_GOV_API_KEY) return process.env.DATA_GOV_API_KEY.trim();
  const f = join(root, '.env.local');
  if (existsSync(f)) { const m = /^\s*DATA_GOV_API_KEY\s*=\s*(.+?)\s*$/m.exec(readFileSync(f, 'utf8')); if (m) return m[1].replace(/^['"]|['"]$/g, ''); }
  return '';
}
const key = loadKey();
const scrub = s => (key ? String(s).split(key).join('<key>') : String(s));
const say = m => console.log('[mandi] ' + scrub(m));

if (!key) { say('no DATA_GOV_API_KEY set: keeping the existing data/mandi/latest.json'); process.exit(0); }

async function page(offset) {
  const url = `${BASE}/resource/${RESOURCE}?` + new URLSearchParams({ 'api-key': key, format: 'json', limit: String(LIMIT), offset: String(offset) });
  for (let attempt = 0; attempt < 6; attempt++) {
    let res;
    try { res = await fetch(url, { headers: { accept: 'application/json' } }); } catch (e) { say(`network error (${e.name}), retry ${attempt + 1}`); await sleep(5000 * (attempt + 1)); continue; }
    if (res.status === 429 || res.status >= 500) { say(`HTTP ${res.status}, waiting before retry ${attempt + 1}`); await sleep(15000 * (attempt + 1)); continue; }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }
  throw new Error('gave up after retries');
}

try {
  const records = [];
  let total = Infinity;
  for (let p = 0; p < MAX_PAGES && records.length < total; p++) {
    const j = await page(records.length);
    const got = j.records ?? [];
    total = Number(j.total ?? 0) || records.length + got.length;
    if (!got.length) break;
    records.push(...got);
    await sleep(PAUSE);
  }
  say(`fetched ${records.length} records (portal total ${Number.isFinite(total) ? total : '?'})`);
  const s = summarise(records, { minCrop: Number(process.env.MANDI_MIN_CROP || 30) });
  if (s.rows < MIN_ROWS) throw new Error(`only ${s.rows} usable rows (need ${MIN_ROWS}); not overwriting`);
  if (existsSync(OUT)) {
    const old = JSON.parse(readFileSync(OUT, 'utf8'));
    if (old.date && s.date < old.date) throw new Error(`new data is dated ${s.date}, older than existing ${old.date}; not overwriting`);
  }
  s.fetchedAt = new Date().toISOString();
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(s));
  say(`wrote ${s.date}: ${s.rows} rows, ${s.markets} markets, ${s.states} states, ${Object.keys(s.crops).length} crops (dropped ${s.dropped.otherDates} other-date, ${s.dropped.invalid} invalid)`);
} catch (e) {
  say(`could not update (${e.message}); keeping the existing data`);
}
