// Push se pehle Lighthouse jaanch (mobile, built site par). Fail hone par exit 1.
//   node scripts/lighthouse-check.mjs                -> naye ya badle tool pages + home
//   node scripts/lighthouse-check.mjs /devotional/hindu-calendar /tools   -> chune hue pages
//   node scripts/lighthouse-check.mjs --all          -> sitemap ke saare pages (dheere, ~20 sec har page)
// Pehle npm run build chalana hai.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const PORT = 3101;
// Kam se kam score. Performance mobile par 4x dheeme CPU se naapta hai; is PC par poori site 55-70 ke beech aati hai (run se run 10 ka farak), isliye 50 se neeche jana roka jata hai. Site ka performance sudharne par ise badhao.
const MIN = { performance: 50, accessibility: 95, 'best-practices': 95, seo: 100 };

if (!existsSync(join(root, 'out', 'sitemap.xml'))) { console.error('out/ nahi mila. Pehle npm run build chalao.'); process.exit(1); }

let args = process.argv.slice(2);
let pages;
if (args.includes('--all')) {
  pages = [...readFileSync(join(root, 'out', 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/kradexo\.com(.*?)<\/loc>/g)].map((m) => m[1] || '/');
} else if (args.length) {
  pages = args;
} else {
  // origin/main ke mukable jo naye tool rows meta.ts mein jude hain, wo aur home
  let added = [];
  try {
    const diff = execFileSync('git', ['diff', 'origin/main', '--unified=0', '--', 'lib/tools/meta.ts'], { cwd: root, encoding: 'utf8' });
    added = [...diff.matchAll(/^\+\s*\['([a-z-]+)', '([a-z0-9-]+)'/gm)].map((m) => `/${m[1]}/${m[2]}`);
  } catch { /* origin/main na ho to sirf home */ }
  pages = ['/', ...added];
}

const chrome = process.env.CHROME_PATH || (await import('@playwright/test')).chromium.executablePath();
const server = spawn(process.execPath, ['e2e/serve.mjs'], { cwd: root, env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));

const tmp = mkdtempSync(join(tmpdir(), 'kx-lh-'));
const failures = [];
try {
  for (const p of pages) {
    const file = join(tmp, 'r.json');
    let j;
    // Performance run se run kaafi hilta hai: kam aaye to ek baar aur chala kar behtar wala lete hain
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', 'lighthouse@13', `http://127.0.0.1:${PORT}${p}`, '--output=json', `--output-path=${file}`, '--quiet', '--only-categories=performance,accessibility,best-practices,seo', '--chrome-flags=--headless=new --no-sandbox'], { env: { ...process.env, CHROME_PATH: chrome }, stdio: 'ignore', shell: process.platform === 'win32', timeout: 240000 });
      } catch (e) { if (!j) failures.push(`${p}  Lighthouse chala nahi (${e.message.split('\n')[0]})`); break; }
      const r = JSON.parse(readFileSync(file, 'utf8'));
      if (!j || r.categories.performance.score > j.categories.performance.score) j = r;
      if (j.categories.performance.score * 100 >= MIN.performance) break;
    }
    if (!j) continue;
    const score = Object.fromEntries(Object.entries(j.categories).map(([k, v]) => [k, Math.round(v.score * 100)]));
    const low = Object.entries(MIN).filter(([k, min]) => score[k] < min);
    console.log(`${low.length ? 'FAIL' : 'ok  '} ${p}  perf ${score.performance}  a11y ${score.accessibility}  best ${score['best-practices']}  seo ${score.seo}`);
    for (const [k, min] of low) {
      failures.push(`${p}  ${k} ${score[k]} (kam se kam ${min})`);
      const ids = j.categories[k].auditRefs.map((r) => r.id).filter((id) => j.audits[id].score !== null && j.audits[id].score < 0.9 && ['binary', 'numeric'].includes(j.audits[id].scoreDisplayMode));
      for (const id of ids) console.log(`       - ${id}: ${j.audits[id].title}${j.audits[id].displayValue ? ' (' + j.audits[id].displayValue + ')' : ''}`);
    }
  }
} finally {
  server.kill();
  rmSync(tmp, { recursive: true, force: true });
}
if (failures.length) { console.error('\nLighthouse mein dikkat:\n- ' + failures.join('\n- ')); process.exit(1); }
console.log('Lighthouse jaanch: sab theek.');
