import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { MANDI, MANDI_DATE, MANDI_LICENSE, MANDI_PAGE } from '../lib/mandiSample';

test('the sample is real-looking and consistent: one date, six crops, min <= modal <= max', () => {
  expect(MANDI_DATE).toBe('2026-12-29');
  expect(MANDI).toHaveLength(60);
  expect([...new Set(MANDI.map(r => r[3]))].sort()).toEqual(['Maize', 'Onion', 'Potato', 'Rice', 'Tomato', 'Wheat']);
  for (const [state, district, market, crop, , , min, max, modal] of MANDI) {
    expect(state && district && market && crop, 'names present').toBeTruthy();
    expect(Number.isFinite(min) && min > 0, `${market} ${crop}`).toBe(true);
    expect(min <= modal && modal <= max, `${market} ${crop}`).toBe(true);
  }
  expect(MANDI_PAGE).toMatch(/^https:\/\/www\.data\.gov\.in\//);
  expect(MANDI_LICENSE).toBe('https://data.gov.in/government-open-data-license-india');
});

test('no API key is stored in the repo or in the built site', () => {
  const walk = (dir: string, out: string[] = []) => {
    for (const f of readdirSync(dir)) {
      if (['node_modules', '.next', 'test-results', '.git', 'fixtures'].includes(f)) continue;
      const p = join(dir, f), s = statSync(p);
      if (s.isDirectory()) walk(p, out); else if (/\.(ts|tsx|js|mjs|json|html|css|txt|md)$/.test(f) && s.size < 3_000_000) out.push(p);
    }
    return out;
  };
  const key = /api-key=[0-9a-f]{20,}|579b464db66ec23bdd0000/;
  for (const dir of ['lib', 'components', 'app', 'public', 'out', 'scripts']) {
    for (const p of walk(dir)) if (!p.endsWith('mandi.spec.ts')) expect(key.test(readFileSync(p, 'utf8')), p).toBe(false);
  }
});

const URL = '/farming/mandi-bhav';

const IS_FULL = JSON.parse(readFileSync('data/mandi/latest.json', 'utf8')).kind === 'full';
test.describe('sample view', () => {
test.skip(IS_FULL, 'latest.json is a full daily file');
test('page: dated and honest about being a sample, with the official source and licence', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('h1')).toHaveText('Mandi Bhav: Crop Prices from AGMARKNET');
  await expect(page.locator('.mb-date')).toContainText('Prices of 29 Dec 2026');
  await expect(page.locator('.mb-date')).toContainText('a sample of 60 records');
  await expect(page.locator('.mb-date')).toContainText('not the full list');
  const src = page.locator('.mb-src');
  await expect(src).toContainText('not updated daily yet');
  await expect(src.locator('a[href^="https://www.data.gov.in/resource/current-daily-price"]')).toHaveCount(1);
  await expect(src.locator('a[href="https://data.gov.in/government-open-data-license-india"]')).toHaveCount(1);
  await expect(src.locator('a[href="https://agmarknet.gov.in/"]')).toHaveCount(1);
  await expect(page.locator('.tool-bar .tb-expand')).toHaveAttribute('aria-label', 'Expand to full width');
});

test('page: crop and state filters, and the per-kg view, use the real numbers', async ({ page }) => {
  await page.goto(URL);
  const wheat = MANDI.filter(r => r[3] === 'Wheat');
  await expect(page.locator('.mb-t tbody tr')).toHaveCount(wheat.length);
  const top = [...wheat].sort((a, b) => b[8] - a[8])[0];
  await expect(page.locator('.mb-t tbody tr').first()).toContainText(top[2]);
  await expect(page.locator('.mb-t tbody tr').first()).toContainText(top[8].toLocaleString('en-IN'));
  await expect(page.locator('.result dl')).toContainText(`${top[2]}, ${top[0]}`);

  await page.locator('#t-unit').selectOption('kg');
  await expect(page.locator('.mb-t tbody tr').first()).toContainText('\u20b9' + (top[8] / 100).toFixed(2));
  await expect(page.locator('.mb-t caption')).toContainText('per kg');
  await page.locator('#t-unit').selectOption('quintal');

  await page.locator('#t-crop').selectOption(IS_FULL ? 'Onion' : 'all');
  await expect(page.locator('.mb-t tbody tr')).toHaveCount(60);
  await expect(page.locator('.result dl')).toHaveCount(0);

  const state = MANDI.find(r => r[3] === 'Onion')![0];
  await page.locator('#t-crop').selectOption('Onion');
  await page.locator('#t-state').selectOption(state);
  const n = MANDI.filter(r => r[3] === 'Onion' && r[0] === state).length;
  await expect(page.locator('.mb-t tbody tr')).toHaveCount(n);
  for (const t of await page.locator('.mb-t tbody tr td:nth-child(2)').allInnerTexts()) expect(t).toBe('Onion');

  // a state with no record for the crop says so
  const none = [...new Set(MANDI.map(r => r[0]))].find(s => !MANDI.some(r => r[0] === s && r[3] === 'Onion'))!;
  await page.locator('#t-state').selectOption(none);
  await expect(page.locator('.result')).toContainText('No record for this crop in this state in the sample');
});
});

test('page: phone width has no sideways scroll on the page (the table scrolls inside its box)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.goto(URL);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator('#t-crop').selectOption(IS_FULL ? 'Onion' : 'all');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

// Roz-ke-data wala roop: sirf tab jab data/mandi/latest.json 'full' ho (workflow ke baad).
test('page: daily summary view (only when latest.json is a full daily file)', async ({ page }) => {
  const latest = JSON.parse(readFileSync('data/mandi/latest.json', 'utf8'));
  test.skip(latest.kind !== 'full', 'latest.json is the sample');
  await page.goto(URL);
  await expect(page.locator('.mb-date')).toContainText(/Prices of \d+ \w+ 20\d\d/);
  await expect(page.locator('.mb-date')).toContainText(latest.rows.toLocaleString('en-IN') + ' records');
  const wheat = latest.crops.Wheat.states;
  await expect(page.locator('.mb-t tbody tr')).toHaveCount(wheat.length);
  await expect(page.locator('.mb-t tbody tr').first()).toContainText(wheat[0][0]);
  await expect(page.locator('.mb-t tbody tr').first()).toContainText(wheat[0][3].toLocaleString('en-IN'));
  await expect(page.locator('.mb-src')).not.toContainText('not updated daily yet');
});
