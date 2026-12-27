import { expect, test } from '@playwright/test';
import { GAMES, ITEMS, LIVE_TOPICS } from '../lib/site';
import { ENTRIES } from '../lib/entries';

const OLD: [string, string][] = [
  ...ITEMS.filter(i => i.href.startsWith('/')).map(i => [`/tools${i.href}`, i.href] as [string, string]),
  ...LIVE_TOPICS.map(t => [`/tools/${t}`, `/${t}`] as [string, string]),
  ...ENTRIES.filter(e => e.type === 'guide').map(e => [`/guides${e.href}`, e.href] as [string, string]),
  ['/games/board/bagh-chal', '/games/bagh-chal'],
  ['/games/puzzle/nonogram', '/games/nonogram'],
];

test('every old address moves to the new one for good, keeping the query', async ({ request }) => {
  for (const [from, to] of OLD) {
    const res = await request.get(`${from}?length=12&width=10`, { maxRedirects: 0 });
    expect([res.status(), res.headers().location], from).toEqual([301, `${to}?length=12&width=10`]);
    expect((await request.get(to)).status(), to).toBe(200);
  }
  expect((await request.get('/tools', { maxRedirects: 0 })).status()).toBe(200);
  expect((await request.get('/guides', { maxRedirects: 0 })).status()).toBe(301);
});

test('addresses are /<topic>/<slug>, unique, and never collide with fixed pages', () => {
  const reserved = ['about', 'contact', 'privacy', 'terms', 'tools', 'games', 'guides', 'dev', 'manifests'];
  const internal = ENTRIES.filter(e => e.href.startsWith('/'));
  expect(new Set(internal.map(e => e.href)).size).toBe(internal.length);
  for (const e of internal) expect(e.href, e.name).toMatch(new RegExp(`^/${e.topic}/[a-z0-9-]+$`));
  for (const t of LIVE_TOPICS) expect(reserved, t).not.toContain(t);
  for (const g of GAMES) expect(ENTRIES.filter(e => e.slug === g.slug), g.slug).toHaveLength(1);
});

test('list pages show one type from the whole site, and topic pages group by type', async ({ page }) => {
  await page.goto('/tools');
  await expect(page.locator('a.card')).toHaveCount(ITEMS.length);
  await page.goto('/games');
  await expect(page.locator('.group h2')).toHaveText(['Puzzle', 'Board', 'Party']);
  await expect(page.locator('a.card')).toHaveCount(GAMES.length);
  await page.goto('/blogs');
  await expect(page.locator('a.card')).toHaveCount(3);
  await page.goto('/devotional');
  await expect(page.locator('.kind-title')).toHaveText(['Tools', 'Blogs']);
  await expect(page.locator('.kind-tabs a')).toHaveText(['Tools', 'Blogs']);
  await page.goto('/money');
  await expect(page.locator('.kind-title')).toHaveText(['Tools']);
  await expect(page.locator('.kind-tabs')).toHaveCount(0);
  await page.goto('/devotional/jaap-counter');
  await expect(page.locator('.crumbs')).toHaveText('Home / Devotional & festivals / Mantra & jaap / Jaap Counter');
  await expect(page.locator('.crumbs a')).toHaveCount(2);
});

test('the 3D scene is only in home and topic heroes, and off for reduced motion', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 }); });
  for (const path of ['/', '/devotional', '/games']) {
    await page.goto(path);
    await expect(page.locator('.scene3d canvas'), path).toHaveCount(1);
  }
  for (const path of ['/devotional/jaap-counter', '/home/concrete-calculator', '/games/bagh-chal']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('.scene3d'), path).toHaveCount(0);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await expect(page.locator('.scene3d canvas')).toHaveCount(0);
});
