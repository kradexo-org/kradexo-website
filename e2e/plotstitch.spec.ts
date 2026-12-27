import { expect, test } from '@playwright/test';
import { heron, quadrilateral, shoelace, triangleProblem } from '../lib/plot';
import { makePattern, palette, thread, SYMBOLS } from '../lib/crossstitch';

test('area maths: Heron, quadrilateral and impossible triangles', () => {
  expect(heron(3, 4, 5)).toBeCloseTo(6, 6);
  expect(triangleProblem(20, 10, 5)).toContain('cannot make a triangle');
  expect(triangleProblem(3, 4, 5)).toBeNull();
  // a 40 x 30 rectangle: diagonal 50
  const r = quadrilateral(40, 30, 40, 30, 50);
  expect(typeof r).toBe('object');
  if (typeof r === 'object') { expect(r.area).toBeCloseTo(1200, 4); expect(shoelace(r.points)).toBeCloseTo(1200, 3); expect(r.max).toBeCloseTo(1200, 3); }
  // same four sides, shorter diagonal: smaller area, always below the maximum
  const flat = quadrilateral(40, 30, 40, 30, 35);
  if (typeof flat === 'object') { expect(flat.area).toBeLessThan(1200); expect(shoelace(flat.points)).toBeCloseTo(flat.area, 3); }
  // dented plot: area is the difference of the two triangles, and the drawing agrees
  const dent = quadrilateral(10, 10, 6, 6, 12, true);
  if (typeof dent === 'object') { expect(dent.area).toBeCloseTo(Math.abs(heron(10, 10, 12) - heron(6, 6, 12)), 6); expect(shoelace(dent.points)).toBeCloseTo(dent.area, 3); }
  expect(typeof quadrilateral(10, 5, 8, 8, 30)).toBe('string');
});

test('plot page: result, impossible triangle message, bigha by state', async ({ page }) => {
  await page.goto('/property/plot-area-calculator');
  await page.locator('label:has(span:text-is("Side AB")) input').fill('40');
  await page.locator('label:has(span:text-is("Side BC")) input').fill('30');
  await page.locator('label:has(span:text-is("Side CD")) input').fill('40');
  await page.locator('label:has(span:text-is("Side DA")) input').fill('30');
  await page.locator('label:has(span:text-is("Diagonal AC")) input').fill('50');
  const res = page.locator('.result');
  await expect(res).toContainText('Square feet1,200');
  await expect(res).toContainText('Gaj (square yards)133.33');
  await expect(res).toContainText('Square metres111.48');
  await expect(res.locator('svg')).toHaveCount(1);
  await page.locator('label:has(span:text-is("Diagonal AC")) input').fill('90');
  await expect(page.locator('.tool-box [role=alert]')).toContainText('cannot make a triangle');
  await page.getByRole('button', { name: 'Split into triangles' }).click();
  await expect(res).toContainText('Square feet600');
});

test('cross stitch maths: colours found, counts add up, thread estimate', () => {
  // a 6x2 picture: 3 red, 3 blue cells on top, 6 green below
  const px: number[] = [];
  const put = (r: number, g: number, b: number, n: number) => { for (let i = 0; i < n; i++) px.push(r, g, b, 255); };
  put(250, 0, 0, 3); put(0, 0, 250, 3); put(0, 200, 0, 6);
  const p = makePattern(px, 6, 3 - 1, 3);
  expect(p.palette).toHaveLength(3);
  expect(p.counts.reduce((a, b) => a + b, 0)).toBe(12);
  expect([...p.counts].sort()).toEqual([3, 3, 6]);
  expect(p.palette[0]).toBe('#00c800'); // the biggest colour comes first
  expect(palette([[1, 2, 3]], 5)).toHaveLength(1);
  expect(new Set(SYMBOLS).size).toBe(SYMBOLS.length);
  const t = thread(1000, 14, 2);
  expect(t.skeins).toBe(1);
  expect(thread(10000, 14, 2).skeins).toBeGreaterThan(4);
  // light cells can be left unstitched
  const w = makePattern([255, 255, 255, 255, 0, 0, 0, 255], 2, 1, 2, true);
  expect(w.counts.reduce((a, b) => a + b, 0)).toBe(1);
});

test('cross stitch page: chart, key, PDF with several pages', async ({ page }) => {
  await page.goto('/design/photo-to-cross-stitch-pattern');
  const b64 = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d')!;
    g.fillStyle = '#87ceeb'; g.fillRect(0, 0, 300, 200); g.fillStyle = '#2e8b57'; g.fillRect(0, 140, 300, 60); g.fillStyle = '#ffd700'; g.beginPath(); g.arc(230, 50, 30, 0, 7); g.fill(); g.fillStyle = '#b22222'; g.fillRect(60, 80, 80, 70);
    const bl: Blob = await new Promise(r => c.toBlob(b => r(b!), 'image/png')); const u = new Uint8Array(await bl.arrayBuffer()); let s = ''; u.forEach(x => (s += String.fromCharCode(x))); return btoa(s);
  });
  await page.locator('.drop input').setInputFiles({ name: 'scene.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.locator('label:has(span:has-text("Width in stitches")) input').fill('120');
  await expect(page.locator('.result dl > div').first()).toContainText('stitches');
  await expect(page.getByText('120 × 80 stitches')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
  const { readFileSync } = await import('node:fs');
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(readFileSync(await dl.path()));
  expect(doc.getPageCount()).toBe(1 + 3 * 2); // key + 3 x 2 chart pages for 120 x 80 at 55 x 75 per page
});
