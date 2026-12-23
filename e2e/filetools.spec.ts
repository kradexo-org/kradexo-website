import { expect, test } from '@playwright/test';
import * as B from '../lib/b64img';
import * as K from '../lib/color';
import * as P from '../lib/pages';
import * as G from '../lib/gradient';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { readFileSync } from 'node:fs';

// A PDF whose page widths tell the pages apart: page i is base + i points wide
async function makePdf(pages: number, base: number, password = false) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) doc.addPage([base + i, 300]).drawText(`Page ${i}`, { x: 20, y: 150, size: 24, font });
  const bytes = Buffer.from(await doc.save());
  return password ? Buffer.from(bytes.toString('latin1').replace('/Root', '/Encrypt 99 0 R /Root'), 'latin1') : bytes;
}
const widths = async (buf: Buffer | Uint8Array) => (await PDFDocument.load(buf)).getPages().map(p => Math.round(p.getWidth()));

// 2x1 PNG: one red and one blue pixel
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAIAAAB7QOjdAAAADUlEQVR4nGP4zwAE/wEHAAH/4iOeWQAAAABJRU5ErkJggg==';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"><rect width="4" height="3" fill="red"/></svg>';

test.describe('Image to Base64', () => {
  test('sniffs, decodes and builds snippets', () => {
    const png = B.decode(PNG);
    expect('mime' in png && png.mime).toBe('image/png');
    expect(B.decode(`data:image/jpeg;base64,${PNG}`)).toMatchObject({ mime: 'image/png' }); // the bytes win over the label
    expect(B.decode(`<img src="data:image/png;base64,${PNG}" alt="x">`)).toMatchObject({ mime: 'image/png' });
    expect(B.decode(PNG.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''))).toMatchObject({ mime: 'image/png' });
    expect(B.decode(`data:image/svg+xml,${encodeURIComponent(SVG)}`)).toMatchObject({ mime: 'image/svg+xml' });
    expect(B.decode('hello world!')).toHaveProperty('error');
    expect(B.decode(PNG.slice(0, 21))).toHaveProperty('error');
    expect(B.decode(btoa('just some text'))).toMatchObject({ error: expect.stringContaining('not to an image') });
    expect(B.sniff(new TextEncoder().encode('<?xml version="1.0"?>\n' + SVG))).toBe('image/svg+xml');
    expect(B.snippet('img', 'image/png', 'AAAA', 'my_logo.png', 16, 8)).toBe('<img src="data:image/png;base64,AAAA" alt="my logo" width="16" height="8">');
    expect(B.snippet('css', 'image/png', 'AAAA')).toBe('background-image: url("data:image/png;base64,AAAA");');
    expect(JSON.parse(B.snippet('json', 'image/png', 'AAAA', 'a.png'))).toEqual({ name: 'a.png', type: 'image/png', base64: 'AAAA' });
    const big = new Uint8Array(200_000).map((_, i) => i % 256);
    expect(atob(B.encode(big)).length).toBe(big.length);
  });

  test('encodes a chosen image and decodes Base64 back to a download', async ({ page }) => {
    await page.goto('/files/image-to-base64');
    await page.locator('#b64-file').setInputFiles({ name: 'dot.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') });
    const result = page.locator('.result');
    await expect(result).toContainText('2 × 1');
    await expect(result).toContainText('PNG');
    await expect(page.locator('#b64-out')).toHaveValue(`data:image/png;base64,${PNG}`);
    await page.getByRole('button', { name: 'HTML <img>' }).click();
    await expect(page.locator('#b64-out')).toHaveValue(`<img src="data:image/png;base64,${PNG}" alt="dot" width="2" height="1">`);
    await page.getByRole('button', { name: 'Base64 only' }).click();
    await expect(page.locator('#b64-out')).toHaveValue(PNG);

    await page.locator('#b64-file').setInputFiles({ name: 'notes.png', mimeType: 'image/png', buffer: Buffer.from('not an image') });
    await expect(result).toContainText('does not look like an image');

    await page.getByRole('button', { name: 'Base64 → Image' }).click();
    await page.locator('#b64-in').fill('%%%');
    await expect(result).toContainText('not valid Base64');
    await expect(page.locator('#b64-in')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#b64-in').fill(`data:image/png;base64,${PNG}`);
    await expect(result).toContainText('2 × 1');
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download PNG' }).click()]);
    expect(download.suggestedFilename()).toBe('image.png');
  });
});

test.describe('Color Picker', () => {
  test('converts between formats and finds names', () => {
    const c = K.fromHex('#1e3a8a')!;
    expect(K.format(c, 'rgb')).toBe('rgb(30, 58, 138)');
    expect(K.format(c, 'hsl')).toBe('hsl(224, 64%, 33%)');
    expect(K.format(c, 'hsv')).toBe('hsv(224, 78%, 54%)');
    expect(K.format(c, 'cmyk')).toBe('cmyk(78%, 58%, 0%, 46%)');
    for (const f of ['rgb', 'hsl', 'hsv', 'cmyk'] as const) {
      const back = K.parse(K.format(c, f), f)!;
      expect(Math.abs(back.r - c.r) + Math.abs(back.g - c.g) + Math.abs(back.b - c.b), f).toBeLessThanOrEqual(6);
    }
    expect(K.toHex(K.parse('30 58 138', 'rgb')!)).toBe('#1e3a8a');
    expect(K.toHex(K.parse('#F60', 'hex')!)).toBe('#ff6600');
    expect(K.toHex(K.parse('Tomato', 'hex')!)).toBe('#ff6347');
    expect(K.toHex(K.parse('grey', 'hex')!)).toBe('#808080');
    expect(K.parse('rgb(300, 0, 0)', 'rgb')).toBeNull();
    expect(K.parse('hsl(10, 50%)', 'hsl')).toBeNull();
    expect(K.toHex(K.parse('cmyk(0, 0, 0, 100)', 'cmyk')!)).toBe('#000000');
    expect(K.nearestName(K.fromHex('#ff6347')!)).toEqual({ name: 'tomato', exact: true });
    expect(K.nearestName(K.fromHex('#1e3a8a')!).name).toMatch(/blue/);
    expect(K.shades(c)).toHaveLength(10);
    expect(K.shades(c)[5]).toBe('#1e3a8a');
    const [h, sat, l] = K.rgbToHsl(c);
    expect(K.harmonies(c)[0][1][1]).toBe(K.toHex(K.hslToRgb(h + 180, sat, l)));
    expect(K.harmonies(c)[0][1][0]).toBe('#1e3a8a');
  });

  test('typing a code updates every format, swatches pick colours, and recent colours are kept', async ({ page }) => {
    await page.goto('/design/color-picker');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.locator('#cp-hex').fill('#1e3a8a');
    await expect(page.locator('#cp-rgb')).toHaveValue('rgb(30, 58, 138)');
    await expect(page.locator('#cp-cmyk')).toHaveValue('cmyk(78%, 58%, 0%, 46%)');
    await expect(page.locator('.result')).toContainText('Contrast with white text');
    await expect(page.locator('.result')).toContainText('AAA');
    await page.locator('#cp-rgb').fill('rgb(255, 99, 71)');
    await expect(page.locator('#cp-hex')).toHaveValue('#ff6347');
    await expect(page.locator('.result')).toContainText(/Colour name\s*tomato/);
    await page.locator('#cp-hsl').fill('hsl(500');
    await expect(page.locator('#cp-hsl')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#cp-hex')).toHaveValue('#ff6347');
    await page.locator('.cp-shades .cp-swatch').first().click();
    await expect(page.locator('#cp-hex')).not.toHaveValue('#ff6347');
    await expect(page.locator('.cp-set[aria-label="Recent colours"] .cp-swatch').first()).toBeVisible({ timeout: 4000 });
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kx-color-recent') ?? '[]').length)).toBeGreaterThan(0);
  });

  test('picks a pixel from an opened image', async ({ page }) => {
    await page.goto('/design/color-picker');
    await page.locator('.cp-file input').setInputFiles({ name: 'dots.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') });
    const cv = page.locator('.cp-image > canvas');
    await expect(cv).toBeVisible();
    await expect.poll(() => cv.evaluate((c: HTMLCanvasElement) => c.width)).toBe(2);
    const box = (await cv.boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.75, box.y + box.height / 2);
    await expect(page.locator('#cp-hex')).toHaveValue('#0000ff');
    await page.mouse.click(box.x + box.width * 0.25, box.y + box.height / 2);
    await expect(page.locator('#cp-hex')).toHaveValue('#ff0000');
  });

  test('opens on a colour from a shared link', async ({ page }) => {
    await page.goto('/design/color-picker#c=ff6600');
    await expect(page.locator('#cp-hex')).toHaveValue('#ff6600');
  });
});

test.describe('PDF helpers', () => {
  test('page ranges', () => {
    expect(P.parseRanges('', 5)).toEqual({ ranges: [[1, 5]] });
    expect(P.parseRanges('1-3, 5', 9)).toEqual({ ranges: [[1, 3], [5, 5]] });
    expect(P.parseRanges('8-', 10)).toEqual({ ranges: [[8, 10]] });
    expect(P.parseRanges('-2; 4 to 5', 10)).toEqual({ ranges: [[1, 2], [4, 5]] });
    expect(P.parseRanges('12', 10)).toMatchObject({ error: expect.stringContaining('has 10 pages') });
    expect(P.parseRanges('5-2', 10)).toMatchObject({ error: expect.stringContaining('backwards') });
    expect(P.parseRanges('0', 10)).toHaveProperty('error');
    expect(P.parseRanges('a-b', 10)).toHaveProperty('error');
    expect(P.pagesOf([[1, 3], [2, 4]])).toEqual([1, 2, 3, 4]);
    expect(P.rangesText([5, 1, 2, 3, 9, 10])).toBe('1-3, 5, 9-10');
    expect(P.chunks(7, 3)).toEqual([[1, 3], [4, 6], [7, 7]]);
  });
});

test.describe('Merge PDF', () => {
  test('merges files in the chosen order with page ranges', async ({ page }) => {
    await page.goto('/files/merge-pdf');
    await page.locator('#merge-files').setInputFiles([
      { name: 'alpha.pdf', mimeType: 'application/pdf', buffer: await makePdf(3, 100) },
      { name: 'beta.pdf', mimeType: 'application/pdf', buffer: await makePdf(2, 500) },
    ]);
    const rows = page.locator('.pdf-list li');
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toContainText('3 pages');
    await expect(rows.first().locator('img.pdf-thumb')).toBeVisible();
    await page.getByRole('button', { name: 'Move beta.pdf up' }).click();
    await expect(rows.first()).toContainText('beta.pdf');
    const range = page.getByLabel('Pages to use from alpha.pdf');
    await range.fill('9');
    await expect(page.locator('.pdf-list .ft-error')).toContainText('has 3 pages');
    await expect(page.getByRole('button', { name: /^Merge/ })).toBeDisabled();
    await range.fill('3, 1');
    await expect(page.getByRole('button', { name: /^Merge/ })).toHaveText('Merge 2 files · 4 pages');
    await page.getByRole('button', { name: /^Merge/ }).click();
    await expect(page.locator('.result')).toContainText('beta-merged.pdf');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download merged PDF' }).click()]);
    expect(dl.suggestedFilename()).toBe('beta-merged.pdf');
    expect(await widths(readFileSync((await dl.path())!))).toEqual([501, 502, 103, 101]);
  });

  test('explains files it cannot use', async ({ page }) => {
    await page.goto('/files/merge-pdf');
    await page.locator('#merge-files').setInputFiles([
      { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') },
      { name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7 nonsense') },
    ]);
    await expect(page.locator('.result')).toContainText('notes.txt is not a PDF.');
    await expect(page.locator('.result')).toContainText('broken.pdf could not be read');
    await expect(page.locator('.pdf-list li')).toHaveCount(0);
  });
});

// Names of the files inside a ZIP, from its central directory
const zipNames = (b: Buffer) => { const out: string[] = []; for (let i = b.indexOf('PK\x01\x02', 0, 'latin1'); i >= 0; i = b.indexOf('PK\x01\x02', i + 4, 'latin1')) out.push(b.toString('utf8', i + 46, i + 46 + b.readUInt16LE(i + 28))); return out; };

test.describe('Split PDF', () => {
  test('extracts clicked pages and splits by ranges and every N pages', async ({ page }) => {
    await page.goto('/files/split-pdf');
    await page.locator('#split-file').setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: await makePdf(7, 100) });
    await expect(page.locator('.pdf-pages li')).toHaveCount(7);
    await expect(page.locator('.pdf-pages img')).toHaveCount(7);
    for (const n of [2, 3, 5]) await page.getByRole('button', { name: `Page ${n}`, exact: true }).click();
    await expect(page.locator('#split-ranges')).toHaveValue('2-3, 5');
    await page.getByRole('button', { name: 'Odd' }).click();
    await expect(page.locator('#split-ranges')).toHaveValue('1, 3, 5, 7');
    await page.locator('#split-ranges').fill('6-');
    await page.getByRole('button', { name: 'Extract 2 pages' }).click();
    let [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download PDF' }).click()]);
    expect(dl.suggestedFilename()).toBe('report-pages-6-7.pdf');
    expect(await widths(readFileSync((await dl.path())!))).toEqual([106, 107]);

    await page.getByRole('button', { name: 'Split by ranges' }).click();
    await page.locator('#split-ranges').fill('1-3, 9');
    await expect(page.locator('.pdf-opts .ft-error')).toContainText('has 7 pages');
    await page.locator('#split-ranges').fill('1-3, 4-6, 7-');
    await expect(page.locator('.pdf-group').first()).toHaveText('File 1');
    await page.getByRole('button', { name: 'Split into 3 files' }).click();
    [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download ZIP (3 PDFs)' }).click()]);
    expect(dl.suggestedFilename()).toBe('report-split.zip');
    expect(zipNames(readFileSync((await dl.path())!))).toEqual(['report-part-1-pages-1-3.pdf', 'report-part-2-pages-4-6.pdf', 'report-part-3-page-7.pdf']);

    await page.getByRole('button', { name: 'Every N pages' }).click();
    await page.locator('#split-every').fill('2');
    await expect(page.getByRole('button', { name: 'Split into 4 files' })).toBeEnabled();
    await page.getByRole('button', { name: 'Every page', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Split into 7 files' })).toBeEnabled();
  });

  test('refuses a file that is not a PDF', async ({ page }) => {
    await page.goto('/files/split-pdf');
    await page.locator('#split-file').setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('xx') });
    await expect(page.locator('.result')).toContainText('photo.jpg is not a PDF.');
  });
});

test.describe('PDF to Image', () => {
  test('converts chosen pages at the chosen resolution and zips them', async ({ page }) => {
    await page.goto('/files/pdf-to-image');
    await page.locator('#p2i-file').setInputFiles({ name: 'slides.pdf', mimeType: 'application/pdf', buffer: await makePdf(3, 100) });
    await expect(page.getByRole('button', { name: 'Convert 3 pages to PNG' })).toBeEnabled();
    await page.locator('#p2i-pages').fill('4');
    await expect(page.locator('.p2i-pages .ft-error')).toContainText('has 3 pages');
    await page.locator('#p2i-pages').fill('2-3');
    await page.getByRole('button', { name: '72 DPI' }).click();
    await page.getByRole('button', { name: 'Convert 2 pages to PNG' }).click();
    const items = page.locator('.p2i-grid li');
    await expect(items).toHaveCount(2);
    await expect(items.first()).toContainText('Page 2');
    await expect(items.first()).toContainText('102 × 300');
    let [dl] = await Promise.all([page.waitForEvent('download'), items.nth(1).getByRole('link', { name: 'Download', exact: true }).click()]);
    expect(dl.suggestedFilename()).toBe('slides-page-3.png');
    expect(readFileSync((await dl.path())!).subarray(1, 4).toString()).toBe('PNG');

    await page.getByRole('button', { name: 'JPG' }).click();
    await expect(items).toHaveCount(0);
    await page.getByRole('button', { name: '150 DPI' }).click();
    await page.getByRole('button', { name: 'Convert 2 pages to JPG' }).click();
    await expect(items).toHaveCount(2);
    await expect(items.first()).toContainText('212 × 625');
    [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download all (ZIP)' }).click()]);
    expect(dl.suggestedFilename()).toBe('slides-jpg.zip');
    expect(zipNames(readFileSync((await dl.path())!))).toEqual(['slides-page-2.jpg', 'slides-page-3.jpg']);
  });

  test('explains a password-protected or broken PDF', async ({ page }) => {
    await page.goto('/files/pdf-to-image');
    await page.locator('#p2i-file').setInputFiles('e2e/fixtures/locked.pdf');
    await expect(page.locator('.result .ft-error')).toContainText('locked.pdf is password-protected');
    await page.locator('#p2i-file').setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') });
    await expect(page.locator('.result .ft-error')).toContainText('broken.pdf could not be read');
  });

  test('Merge PDF refuses a password-protected file with a clear message', async ({ page }) => {
    await page.goto('/files/merge-pdf');
    await page.locator('#merge-files').setInputFiles('e2e/fixtures/locked.pdf');
    await expect(page.locator('.result')).toContainText('locked.pdf is password-protected');
  });
});

test.describe('Gradient Generator', () => {
  test('builds CSS, Tailwind, SVG and share links', () => {
    const g: G.Grad = { kind: 'linear', angle: 90, circle: false, x: 50, y: 50, stops: [{ color: '#ff0000', pos: 100 }, { color: '#0000ff', pos: 0 }] };
    expect(G.css(g)).toBe('linear-gradient(90deg, #0000ff 0%, #ff0000 100%)');
    expect(G.cssBlock(g)).toBe('background: #800080;\nbackground: linear-gradient(90deg, #0000ff 0%, #ff0000 100%);');
    expect(G.tailwind(g)).toBe('bg-linear-90 from-[#0000ff] to-[#ff0000]');
    expect(G.tailwind({ ...g, stops: [...g.stops, { color: '#00ff00', pos: 30 }] })).toBe('bg-linear-90 from-[#0000ff] via-[#00ff00] via-30% to-[#ff0000]');
    expect(G.tailwind({ ...g, kind: 'radial', circle: true })).toBe('bg-radial-[circle_at_50%_50%] from-[#0000ff] to-[#ff0000]');
    expect(G.css({ ...g, kind: 'conic', angle: 45, x: 25 })).toBe('conic-gradient(from 45deg at 25% 50%, #0000ff 0%, #ff0000 100%)');
    expect(G.colorAt(g.stops, 50)).toBe('#800080');
    expect(G.line(90, 200, 100).map(Math.round)).toEqual([0, 50, 200, 50]);
    expect(G.line(180, 200, 100).map(v => Math.round(v) + 0)).toEqual([100, 0, 100, 100]);
    expect(G.svg(g, 200, 100)).toContain('x1="0" y1="50" x2="200" y2="50"');
    expect(G.svg({ ...g, kind: 'conic' }, 200, 100)).toBeNull();
    const round = G.decode('#' + G.encode({ ...g, kind: 'radial', circle: true, x: 30 }))!;
    expect(round).toMatchObject({ kind: 'radial', circle: true, x: 30, stops: [{ color: '#0000ff', pos: 0 }, { color: '#ff0000', pos: 100 }] });
    expect(G.decode('#s=zz@5')).toBeNull();
    for (const [name, p] of G.PRESETS) expect(p.stops.length, name).toBeGreaterThanOrEqual(2);
    const r = G.random(() => 0.5);
    expect(r.stops.every(x => /^#[0-9a-f]{6}$/.test(x.color))).toBe(true);
  });

  test('editing colours and type updates the CSS, and the image downloads at the chosen size', async ({ page }) => {
    await page.goto('/design/gradient-generator');
    const cssBox = page.locator('#gg-css');
    await expect(cssBox).toContainText('linear-gradient(135deg, #6366f1 0%, #ec4899 100%)');
    await page.getByLabel('Colour 1 hex code').fill('#ff0000');
    await page.getByRole('button', { name: '90 degrees' }).click();
    await expect(cssBox).toContainText('linear-gradient(90deg, #ff0000 0%, #ec4899 100%)');
    await page.getByRole('button', { name: 'Add colour' }).click();
    await expect(page.locator('.gg-list li')).toHaveCount(3);
    await page.getByLabel('Colour 3 position').fill('20');
    await expect(cssBox).toContainText('#ff0000 0%, ');
    await expect(page.locator('#gg-tw')).toContainText('via-20%');
    await page.getByRole('button', { name: 'Remove colour 3' }).click();
    await expect(page.getByRole('button', { name: 'Remove colour 1' })).toBeDisabled();

    await page.getByRole('button', { name: 'Radial', exact: true }).click();
    await page.getByRole('button', { name: 'Circle' }).click();
    await expect(cssBox).toContainText('radial-gradient(circle at 50% 50%');
    await page.getByLabel('Image width in pixels').fill('320');
    await page.getByLabel('Image height in pixels').fill('200');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
    expect(dl.suggestedFilename()).toBe('gradient-320x200.png');
    const png = readFileSync((await dl.path())!);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([320, 200]);

    await page.getByRole('button', { name: 'Conic' }).click();
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeDisabled();
    await page.getByRole('button', { name: 'Rainbow' }).click();
    await expect(page.locator('.gg-list li')).toHaveCount(7);
  });

  test('opens a gradient from a shared link', async ({ page }) => {
    await page.goto('/design/gradient-generator#k=l&a=45&c=0&x=50&y=50&s=000000@0,ffffff@100');
    await expect(page.locator('#gg-css')).toContainText('linear-gradient(45deg, #000000 0%, #ffffff 100%)');
  });
});
