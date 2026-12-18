import { expect, test } from '@playwright/test';
import * as C from '../lib/tools/calc';

test('land, farm, money and marks arithmetic', () => {
  expect(C.round(C.bighaToAcre(1, C.BIGHA.punjab), 3)).toBe(0.625);
  expect(C.round(C.bighaToAcre(3.025, C.BIGHA.assam), 2)).toBe(1);
  const f = C.fertilizer(50, 23, 30);
  expect([C.round(f.dap), C.round(f.urea), C.round(f.mop), C.round(f.extraN)]).toEqual([50, 89.13, 50, 0]);
  expect(C.fertilizer(5, 46, 0)).toMatchObject({ urea: 0 });
  expect(C.profit(400, 500)).toEqual({ profit: 100, margin: 20, markup: 25 });
  expect(C.fuel(360, 18, 100, 4)).toEqual({ litres: 20, cost: 2000, each: 500 });
});

test('Indian number words', () => {
  expect(C.indianWords(0, 'en')).toBe('zero');
  expect(C.indianWords(125075, 'en')).toBe('one lakh twenty-five thousand seventy-five');
  expect(C.indianWords(125075, 'hi')).toBe('एक लाख पच्चीस हज़ार पचहत्तर');
  expect(C.indianWords(23000000, 'en')).toBe('two crore thirty lakh');
  expect(C.indianWords(99, 'hi')).toBe('निन्यानवे');
});

test('time zones, recipes and contrast', () => {
  expect(C.fromZone('2027-01-15T18:00', 'Asia/Kolkata')!.toISOString()).toBe('2027-01-15T12:30:00.000Z');
  expect(C.fromZone('2027-07-15T09:00', 'Europe/London')!.toISOString()).toBe('2027-07-15T08:00:00.000Z');
  expect(C.scaleLine('1 1/2 cup water', 2)).toBe('3 cup water');
  expect(C.scaleLine('1/2 tsp salt', 3)).toBe('1.5 tsp salt');
  expect(C.scaleLine('salt to taste', 3)).toBe('salt to taste');
  expect(C.contrast('#000000', '#ffffff')).toBe(21);
  expect(C.round(C.contrast('#777777', '#ffffff')!, 2)).toBe(4.48);
  expect(C.contrast('red', '#fff')).toBeNull();
});

test('Kruti Dev to Unicode', () => {
  const pairs: [string, string][] = [
    ['Hkkjr', 'भारत'], ['fgUnh', 'हिन्दी'], ['ueLrs', 'नमस्ते'], ['dqN', 'कुछ'], ['fo|ky;', 'विद्यालय'], ['deZ', 'कर्म'],
    ['vkidk', 'आपका'], ['Ldwy', 'स्कूल'], ["'kgj", 'शहर'], ['{kek', 'क्षमा'], ['iz;ksx', 'प्रयोग'], ['oekZ', 'वर्मा'],
    ['vks', 'ओ'], [',sls', 'ऐसे'], ['fdrkc', 'किताब'], ['bZ', 'ई'], ['gSA', 'है।'], ['jk\"Vª', 'राष्ट्र'],
  ];
  for (const [from, to] of pairs) expect(C.krutiToUnicode(from), from).toBe(to);
});

test('converter, counter, wheel and title checker work in the page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/files/jpg-to-png-converter');
  const jpg = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d')!.fillRect(0, 0, 4, 4); return c.toDataURL('image/jpeg').split(',')[1]; });
  await page.locator('input[type=file]').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpg, 'base64') });
  await expect(page.getByRole('link', { name: 'Download PNG' })).toHaveAttribute('download', 'photo.png');

  await page.goto('/files/png-to-jpg-converter');
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d')!.fillRect(0, 0, 4, 4); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await page.locator('input[type=file]').setInputFiles(['shot.png', 'shot.png'].map(name => ({ name, mimeType: 'image/png', buffer: png })));
  await expect(page.getByRole('link', { name: 'Download JPG' })).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Download JPG' }).nth(1)).toHaveAttribute('download', 'shot-2.jpg');
  const [zipped] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download all/ }).click()]);
  const bytes = require('fs').readFileSync(await zipped.path());
  expect(bytes.subarray(0, 4).toString('latin1')).toBe('PK\x03\x04');
  expect(bytes.readUInt16LE(bytes.length - 12)).toBe(2);
  await page.locator('input[type=file]').setInputFiles({ name: 'more.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('link', { name: 'Download JPG' })).toHaveCount(3);
  await page.getByRole('button', { name: /Clear list/ }).click();
  await expect(page.getByRole('link', { name: 'Download JPG' })).toHaveCount(0);

  await page.goto('/devotional/jaap-counter');
  await page.locator('.tap').click();
  await page.locator('.tap').click();
  await expect(page.locator('.jaap .big')).toContainText('2 / 108');
  await page.reload();
  await expect(page.locator('.jaap .big')).toContainText('2 / 108');

  await page.goto('/everyday/spin-wheel');
  await page.locator('textarea').fill('only\nthese');
  await page.locator('.tap').click();
  await expect(page.locator('.wheel .big')).toHaveText(/^(only|these)$/, { timeout: 8000 });

  await page.goto('/creator/youtube-title-length-checker');
  await page.locator('#t-title').fill('x'.repeat(101));
  await expect(page.locator('.len.over')).toContainText('101 / 100');
  expect(errors).toEqual([]);
});
