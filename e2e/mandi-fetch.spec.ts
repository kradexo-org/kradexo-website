import { expect, test } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileP = promisify(execFile);
import { createServer } from 'node:http';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Mock data.gov.in par fetch script ka poora flow chalata hai: nakli key, saved asli rows, koi network nahi.
const rows: Record<string, string>[] = JSON.parse(readFileSync('e2e/fixtures/mandi-rows.json', 'utf8'));
const FAKE_KEY = 'test-key-not-real-0000';

function sandbox() {
  const d = mkdtempSync(join(tmpdir(), 'mandi-'));
  mkdirSync(join(d, 'scripts')); mkdirSync(join(d, 'data', 'mandi'), { recursive: true });
  for (const f of ['fetch-mandi.mjs', 'mandi-summary.mjs']) cpSync(join('scripts', f), join(d, 'scripts', f));
  return d;
}
async function serve(handler: (url: URL) => { status: number; body: unknown }) {
  const seen: string[] = [];
  const srv = createServer((req, res) => { const u = new URL(req.url!, 'http://x'); seen.push(u.toString()); const r = handler(u); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(JSON.stringify(r.body)); });
  await new Promise<void>(r => srv.listen(0, '127.0.0.1', r));
  const port = (srv.address() as { port: number }).port;
  return { base: `http://127.0.0.1:${port}`, seen, close: () => srv.close() };
}
const run = async (d: string, env: Record<string, string>) => (await execFileP('node', [join(d, 'scripts', 'fetch-mandi.mjs')], { env: { ...process.env, DATA_GOV_API_KEY: '', ...env }, encoding: 'utf8' })).stdout;

test('fetch: pages through the API, writes the summary, never prints the key', async () => {
  const d = sandbox();
  const s = await serve(u => { const off = +(u.searchParams.get('offset') ?? 0), lim = +(u.searchParams.get('limit') ?? 10); return { status: 200, body: { total: rows.length, records: rows.slice(off, off + lim) } }; });
  const out = await run(d, { MANDI_API_BASE: s.base, DATA_GOV_API_KEY: FAKE_KEY, MANDI_MIN_ROWS: '10', MANDI_MIN_CROP: '1', MANDI_PAUSE_MS: '0' });
  s.close();
  expect(out).not.toContain(FAKE_KEY);
  expect(s.seen.every(x => x.includes('api-key=' + FAKE_KEY))).toBe(true);
  const j = JSON.parse(readFileSync(join(d, 'data', 'mandi', 'latest.json'), 'utf8'));
  expect(j.date).toBe('2026-12-29');
  expect(j.rows).toBe(rows.length);
  expect(Object.keys(j.crops).sort()).toEqual(['Maize', 'Onion', 'Potato', 'Rice', 'Tomato', 'Wheat'].filter(c => rows.some(r => r.commodity === c)));
  expect(JSON.stringify(j)).not.toContain(FAKE_KEY);
  for (const c of Object.values(j.crops) as { states: [string, number, number, number, number][] }[]) for (const [, n, lo, mo, hi] of c.states) { expect(n).toBeGreaterThan(0); expect(lo <= mo && mo <= hi).toBe(true); }
});

test('fetch: failure or too-small answer keeps the existing file', async () => {
  const d = sandbox();
  const keep = JSON.stringify({ date: '2026-12-28', rows: 5000, crops: {} });
  writeFileSync(join(d, 'data', 'mandi', 'latest.json'), keep);
  const bad = await serve(() => ({ status: 403, body: {} }));
  await run(d, { MANDI_API_BASE: bad.base, DATA_GOV_API_KEY: FAKE_KEY, MANDI_PAUSE_MS: '0' }); bad.close();
  expect(readFileSync(join(d, 'data', 'mandi', 'latest.json'), 'utf8')).toBe(keep);
  const small = await serve(() => ({ status: 200, body: { total: 3, records: rows.slice(0, 3) } }));
  await run(d, { MANDI_API_BASE: small.base, DATA_GOV_API_KEY: FAKE_KEY, MANDI_PAUSE_MS: '0' }); small.close();
  expect(readFileSync(join(d, 'data', 'mandi', 'latest.json'), 'utf8')).toBe(keep);
});

test('fetch: older data never replaces newer data; no key means no call', async () => {
  const d = sandbox();
  const keep = JSON.stringify({ date: '2027-01-05', rows: 5000, crops: {} });
  writeFileSync(join(d, 'data', 'mandi', 'latest.json'), keep);
  const s = await serve(() => ({ status: 200, body: { total: rows.length, records: rows } }));
  await run(d, { MANDI_API_BASE: s.base, DATA_GOV_API_KEY: FAKE_KEY, MANDI_MIN_ROWS: '10', MANDI_MIN_CROP: '1', MANDI_PAUSE_MS: '0' });
  expect(readFileSync(join(d, 'data', 'mandi', 'latest.json'), 'utf8')).toBe(keep);
  const n = s.seen.length;
  await run(d, { MANDI_API_BASE: s.base }); s.close();
  expect(s.seen.length).toBe(n);
  expect(existsSync(join(d, 'data', 'mandi', 'latest.json'))).toBe(true);
});
