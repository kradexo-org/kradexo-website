import { expect, test } from '@playwright/test';
import * as C from '../lib/tools/calc';
import { TOOL_META } from '../lib/tools/meta';
import { ARTICLES } from '../lib/tools/content';

test.describe('hisaab', () => {
  test('text, time and money', () => {
    expect(C.removeLineBreaks('a-\nwise man\nsaid\n\nnext', true, true)).toBe('awise man said\n\nnext');
    expect(C.removeLineBreaks('one\r\ntwo\n\nthree', false, false)).toBe('one two three');
    expect(C.fromUnix('1800000000')!.toISOString()).toBe('2027-01-15T08:00:00.000Z');
    expect(C.fromUnix('1800000000000')!.toISOString()).toBe('2027-01-15T08:00:00.000Z');
    expect(C.fromUnix('abc')).toBeNull();
    expect(C.sip(1000, 0, 2)).toEqual({ invested: 24000, value: 24000, gain: 0 });
    expect(Math.round(C.sip(5000, 12, 10).value)).toBe(1161695);
  });

  test('health, percent and passwords', () => {
    expect(C.water(60, 30, false)).toEqual({ low: 2.15, high: 2.45 });
    expect(C.percentChange(800, 1000)).toBe(25);
    expect(C.percentChange(0, 5)).toBeNull();
    const sets = Object.values(C.PASSWORD_SETS);
    const pw = C.password(20, sets, C.secureRandom);
    expect(pw).toHaveLength(20);
    for (const s of sets) expect([...pw].some(c => s.includes(c))).toBe(true);
    expect(C.password(10, [], C.secureRandom)).toBe('');
  });
});

test('every tool has its own article of a sensible length', () => {
  for (const [, slug] of TOOL_META) {
    const a = ARTICLES[slug];
    expect(a, slug).toBeTruthy();
    const words = [a.lead, ...a.how, ...a.faq.flat()].join(' ').split(/\s+/).length;
    expect(words, slug).toBeGreaterThanOrEqual(130);
    expect(words, slug).toBeLessThanOrEqual(480);
  }
});

// Tools that start empty by design: they wait for a file, the camera, a click or a long job. Their own specs check the result.
const NEEDS_INPUT = new Set(['add-name-date-on-photo', 'photo-signature-joiner', 'passport-photo-a4-sheet', 'signature-resize', 'hide-aadhaar-number', 'screenshot-beautifier', 'heic-to-jpg-converter', 'change-image-dpi', 'instagram-grid-maker', 'photo-to-cross-stitch-pattern', 'subtitle-shifter', 'barcode-scanner', 'online-tanpura', 'typing-master']);

for (const [topic, slug, , name] of TOOL_META) {
  test(`${name} loads with one H1, shows a result and has no errors or overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({ width: 375, height: 780 });
    const res = await page.goto(`/${topic}/${slug}`);
    expect(res!.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(name);
    await expect(page.locator('.tool-header h1')).toHaveText(name);
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.locator('nav.more a[aria-current=page]')).toHaveText(name);
    if (!NEEDS_INPUT.has(slug)) await expect(page.locator('[data-result], .result').first()).not.toBeEmpty();
    await expect(page.locator('meta[name=robots][content*=noindex]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('typing in a tool changes its result', async ({ page }) => {
  await page.goto('/money/sip-calculator');
  await page.locator('#t-monthly').fill('1000');
  await page.locator('#t-rate').fill('0');
  await page.locator('#t-years').fill('2');
  await expect(page.locator('.result dd').first()).toHaveText('₹24,000');
});

test('Unix Timestamp Converter opens on the current time', async ({ page }) => {
  const before = Math.floor(Date.now() / 1000);
  await page.goto('/developer/unix-timestamp-converter');
  const stamp = page.locator('#t-stamp');
  await expect(stamp).not.toHaveValue('1800000000');
  const shown = Number(await stamp.inputValue());
  expect(shown).toBeGreaterThanOrEqual(before);
  expect(shown).toBeLessThanOrEqual(Math.floor(Date.now() / 1000));
  await expect(page.locator('.result dt').first()).toHaveText('UTC');
  await expect(page.locator('.result dd').nth(2)).toHaveText(new Date(shown * 1000).toISOString());
});
