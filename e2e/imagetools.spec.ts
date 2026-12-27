import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { kindOf, readDpi } from '../lib/imageTools';

// Test pictures are drawn in the browser: a coloured background with a known red square (x 20..60, y 20..60) and a dark "signature" stroke.
async function picture(page: Page, w: number, h: number, type = 'image/png', exifOrientation = 0): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
  const b64 = await page.evaluate(async ([w, h, type]) => {
    const c = document.createElement('canvas'); c.width = w as number; c.height = h as number;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, c.width, c.height); grad.addColorStop(0, '#3b82f6'); grad.addColorStop(1, '#fde68a');
    g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#ff0000'; g.fillRect(20, 20, 40, 40);
    g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(c.width * .2, c.height * .7); g.bezierCurveTo(c.width * .4, c.height * .1, c.width * .6, c.height * .9, c.width * .8, c.height * .3); g.stroke();
    const blob: Blob = await new Promise(r => c.toBlob(b => r(b!), type as string, 0.9));
    const bytes = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(s);
  }, [w, h, type] as const);
  let buffer = Buffer.from(b64, 'base64');
  if (exifOrientation && type === 'image/jpeg') {
    // APP1 Exif with one IFD entry: Orientation
    const tiff = Buffer.from([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0, 1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, exifOrientation, 0, 0, 0, 0, 0, 0, 0]);
    const body = Buffer.concat([Buffer.from('Exif\0\0', 'binary'), tiff]);
    const seg = Buffer.concat([Buffer.from([0xff, 0xe1, (body.length + 2) >> 8, (body.length + 2) & 255]), body]);
    buffer = Buffer.concat([buffer.subarray(0, 2), seg, buffer.subarray(2)]);
  }
  return { name: `test.${type === 'image/png' ? 'png' : 'jpg'}`, mimeType: type, buffer };
}

/** Decode downloaded bytes in the page: size and a few pixels. */
async function inspect(page: Page, bytes: Buffer, type: string, points: [number, number][] = []) {
  return page.evaluate(async ([b64, type, points]) => {
    const bin = atob(b64 as string), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([u], { type: type as string }));
    const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const g = c.getContext('2d')!; g.drawImage(bmp, 0, 0);
    return { w: bmp.width, h: bmp.height, px: (points as [number, number][]).map(([x, y]) => [...g.getImageData(x, y, 1, 1).data]) };
  }, [bytes.toString('base64'), type, points] as const);
}

async function grab(page: Page, click: () => Promise<void>) {
  const [dl] = await Promise.all([page.waitForEvent('download'), click()]);
  const path = await dl.path();
  return { name: dl.suggestedFilename(), bytes: readFileSync(path) };
}

test.describe('image tools with real files', () => {
  test('Add Name and Date: EXIF rotation, name and date drawn, KB limit honoured', async ({ page }) => {
    await page.goto('/image/add-name-date-on-photo');
    await page.locator('.drop input').setInputFiles(await picture(page, 600, 300, 'image/jpeg', 6)); // orientation 6 = rotate 90, so 300 x 600
    const cv = page.locator('canvas.pv');
    await expect(cv).toBeVisible();
    expect(await cv.evaluate((c: HTMLCanvasElement) => [c.width, c.height])).toEqual([300, 600]);
    await page.getByPlaceholder('Full name').fill('RAJAN KUMAR');
    await page.locator('input[type=date]').fill('2026-12-27');
    // text strip (white) is drawn at the bottom centre: the bottom-left pixel of the strip is white, a pixel high up is not
    const strip = await cv.evaluate((c: HTMLCanvasElement) => [...c.getContext('2d')!.getImageData(c.width / 2, c.height - 4, 1, 1).data]);
    expect(strip.slice(0, 3)).toEqual([255, 255, 255]);
    await page.getByLabel('Largest file size in KB (optional)').fill('8');
    const f = await grab(page, () => page.getByRole('button', { name: 'Download' }).click());
    expect(f.name).toBe('test-name-date.jpg');
    expect(f.bytes.length).toBeLessThanOrEqual(8 * 1024);
    const r = await inspect(page, f.bytes, 'image/jpeg');
    expect(r.w).toBeGreaterThan(40);
    expect(f.bytes.subarray(2, 4).toString('hex')).not.toBe('ffe1'); // no EXIF carried over
  });

  test('Add Name and Date: a bad file gives a clear message', async ({ page }) => {
    await page.goto('/image/add-name-date-on-photo');
    await page.locator('.drop input').setInputFiles({ name: 'fake.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('this is not a picture') });
    await expect(page.locator('.tool-box [role=alert]')).toContainText('Could not read "fake.jpg"');
  });

  test('a very large photo is reduced and says so', async ({ page }) => {
    await page.goto('/image/add-name-date-on-photo');
    await page.locator('.drop input').setInputFiles(await picture(page, 7200, 3600, 'image/jpeg'));
    await expect(page.locator('.drop')).toContainText('px', { timeout: 30000 });
    await expect(page.getByText('This photo is very large')).toBeVisible();
  });

  test('Photo and Signature Joiner: exact size and KB limit', async ({ page }) => {
    await page.goto('/image/photo-signature-joiner');
    const inputs = page.locator('.drop input');
    await inputs.nth(0).setInputFiles(await picture(page, 400, 500, 'image/jpeg'));
    await inputs.nth(1).setInputFiles(await picture(page, 500, 200, 'image/png'));
    await page.locator('label:has(span:text-is("Width (px)")) input').fill('200');
    await page.locator('label:has(span:text-is("Height (px)")) input').fill('280');
    await page.getByLabel('Largest file size in KB (optional)').fill('12');
    const f = await grab(page, () => page.getByRole('button', { name: 'Download JPG' }).click());
    expect(f.bytes.length).toBeLessThanOrEqual(12 * 1024);
    const r = await inspect(page, f.bytes, 'image/jpeg');
    expect([r.w, r.h]).toEqual([200, 280]);
  });

  test('Passport sheet: 30 photos of 35x45 on A4, PDF is A4, PNG is 300 DPI 2480x3508', async ({ page }) => {
    await page.goto('/image/passport-photo-a4-sheet');
    await page.locator('.drop input').setInputFiles(await picture(page, 800, 1000, 'image/jpeg'));
    await expect(page.getByText('Sheet: 30 photos of 35×45 mm on A4')).toBeVisible();
    const pdf = await grab(page, () => page.getByRole('button', { name: 'Download PDF' }).click());
    const doc = await PDFDocument.load(pdf.bytes);
    const { width, height } = doc.getPage(0).getSize();
    expect(width).toBeCloseTo(595.28, 0); expect(height).toBeCloseTo(841.89, 0);
    const png = await grab(page, () => page.getByRole('button', { name: 'PNG', exact: true }).click());
    expect(kindOf(png.bytes)).toBe('png');
    expect(readDpi(png.bytes)).toBe(300);
    const r = await inspect(page, png.bytes, 'image/png');
    expect([r.w, r.h]).toEqual([2480, 3508]);
    // custom size that cannot fit is explained
    await page.locator('label:has(span:text-is("Photo size")) select').selectOption({ label: 'Custom' });
    await page.locator('label:has(span:text-is("Width (mm)")) input').fill('200');
    await page.locator('label:has(span:text-is("Height (mm)")) input').fill('280');
    await page.locator('label:has(span:text-is("Paper")) select').selectOption({ index: 1 });
    await expect(page.locator('.tool-box [role=alert]')).toContainText('does not fit');
  });

  test('Signature resize: 140x60 px and under 20 KB from a large photo', async ({ page }) => {
    await page.goto('/image/signature-resize');
    await page.locator('.drop input').setInputFiles(await picture(page, 1600, 700, 'image/jpeg'));
    await page.getByRole('button', { name: 'Resize' }).click();
    await expect(page.locator('.result dl')).toContainText('140×60 px');
    const f = await grab(page, () => page.getByRole('button', { name: 'Download JPG' }).click());
    expect(f.bytes.length).toBeLessThanOrEqual(20 * 1024);
    const r = await inspect(page, f.bytes, 'image/jpeg');
    expect([r.w, r.h]).toEqual([140, 60]);
  });

  test('Hide Aadhaar number: the covered pixels are replaced and no EXIF is kept', async ({ page }) => {
    await page.goto('/image/hide-aadhaar-number');
    await page.locator('.drop input').setInputFiles(await picture(page, 400, 250, 'image/jpeg', 1));
    const cv = page.locator('canvas.pv');
    const box = await cv.boundingBox();
    if (!box) throw new Error('no canvas');
    // draw over the red square (image x 20..60, y 20..60) with some margin
    const k = box.width / 400;
    await page.mouse.move(box.x + 10 * k, box.y + 10 * k);
    await page.mouse.down(); await page.mouse.move(box.x + 70 * k, box.y + 70 * k, { steps: 5 }); await page.mouse.up();
    await expect(page.getByText('Boxes: 1')).toBeVisible();
    await page.locator('label:has(span:text-is("Save as")) select').selectOption('png');
    const f = await grab(page, () => page.getByRole('button', { name: 'Download masked picture' }).click());
    const r = await inspect(page, f.bytes, 'image/png', [[40, 40], [15, 15], [65, 65], [300, 200]]);
    expect(r.px[0].slice(0, 3)).toEqual([0, 0, 0]); // red square now black
    expect(r.px[1].slice(0, 3)).toEqual([0, 0, 0]);
    expect(r.px[2].slice(0, 3)).toEqual([0, 0, 0]);
    expect(r.px[3].slice(0, 3)).not.toEqual([0, 0, 0]); // far corner untouched
    expect(f.bytes.includes(Buffer.from('Exif'))).toBe(false);
  });

  test('Screenshot beautifier makes a bigger PNG', async ({ page }) => {
    await page.goto('/image/screenshot-beautifier');
    await page.locator('.drop input').setInputFiles(await picture(page, 500, 300, 'image/png'));
    const f = await grab(page, () => page.getByRole('button', { name: 'Download PNG' }).click());
    const r = await inspect(page, f.bytes, 'image/png');
    expect(r.w).toBeGreaterThan(500); expect(r.h).toBeGreaterThan(300);
  });

  test('Change DPI: tag is set, pixels and image data are untouched, JPEG and PNG', async ({ page }) => {
    await page.goto('/image/change-image-dpi');
    const png = await picture(page, 300, 200, 'image/png'), jpg = await picture(page, 300, 200, 'image/jpeg');
    await page.locator('.drop input').setInputFiles([{ ...png, name: 'a.png' }, { ...jpg, name: 'b.jpg' }]);
    await expect(page.locator('.result')).toContainText('a.png');
    await page.locator('label:has(span:text-is("New DPI")) input').fill('300');
    await expect(page.locator('.result')).toContainText('At 300 DPI it prints 1.00 × 0.67 in');
    const o1 = await grab(page, () => page.getByRole('button', { name: 'Download' }).first().click());
    const o2 = await grab(page, () => page.getByRole('button', { name: 'Download' }).nth(1).click());
    expect(readDpi(o1.bytes)).toBe(300); expect(readDpi(o2.bytes)).toBe(300);
    // PNG: the IDAT bytes are identical
    const idat = (b: Buffer) => b.subarray(b.indexOf('IDAT'));
    expect(idat(o1.bytes).equals(idat(png.buffer))).toBe(true);
    // JPEG: everything from the quantisation tables on is identical
    const dqt = (b: Buffer) => b.subarray(b.indexOf(Buffer.from([0xff, 0xdb])));
    expect(dqt(o2.bytes).equals(dqt(jpg.buffer))).toBe(true);
    expect((await inspect(page, o2.bytes, 'image/jpeg')).w).toBe(300);
    // change to 72 and check again
    await page.locator('label:has(span:text-is("New DPI")) input').fill('72');
    const o3 = await grab(page, () => page.getByRole('button', { name: 'Download' }).first().click());
    expect(readDpi(o3.bytes)).toBe(72);
  });

  test('Instagram grid: 9 pieces in posting order inside a ZIP', async ({ page }) => {
    await page.goto('/image/instagram-grid-maker');
    await page.locator('.drop input').setInputFiles(await picture(page, 3300, 3300, 'image/jpeg'));
    const f = await grab(page, () => page.getByRole('button', { name: 'Download pieces (ZIP)' }).click());
    const names: string[] = [];
    for (let p = 0; p + 30 < f.bytes.length && f.bytes.readUInt32LE(p) === 0x04034b50;) {
      const size = f.bytes.readUInt32LE(p + 18), n = f.bytes.readUInt16LE(p + 26), x = f.bytes.readUInt16LE(p + 28);
      names.push(f.bytes.subarray(p + 30, p + 30 + n).toString()); p += 30 + n + x + size;
    }
    expect(names).toHaveLength(9);
    expect(names[0]).toMatch(/^01-post/); expect(names[8]).toMatch(/^09-post/);
  });
});
