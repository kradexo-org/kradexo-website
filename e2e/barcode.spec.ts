import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { KINDS, encode, eanCheck, type Kind } from '../lib/barcode';

// An independent decoder (zxing-cpp, as WebAssembly) reads what our encoders draw.
type Z = typeof import('zxing-wasm/reader');
let zx: Z;
test.beforeAll(async () => {
  zx = await import('zxing-wasm/reader');
  zx.setZXingModuleOverrides({ wasmBinary: readFileSync('public/vendor/zxing-wasm/zxing_reader.wasm').buffer as ArrayBuffer });
});

const FORMAT: Record<Kind, string> = { code128: 'Code128', ean13: 'EAN-13', ean8: 'EAN-8', upca: 'UPC-A', code39: 'Code39', itf: 'ITF' };

function image(modules: string, scale = 4, h = 120, quiet = 12) {
  const w = (modules.length + 2 * quiet) * scale, data = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let i = 0; i < modules.length; i++) if (modules[i] === '1') for (let y = 0; y < h; y++) for (let x = 0; x < scale; x++) { const p = (y * w + (quiet + i) * scale + x) * 4; data[p] = data[p + 1] = data[p + 2] = 0; }
  return { data, width: w, height: h, colorSpace: 'srgb' as const } as ImageData;
}

const CASES: [Kind, string, string][] = [
  ['code128', 'KRADEXO-2026', 'KRADEXO-2026'], ['code128', 'Hello World 123', 'Hello World 123'], ['code128', '1234567890', '1234567890'], ['code128', 'AB12345678CD', 'AB12345678CD'],
  ['code128', '12', '12'], ['code128', '123456789', '123456789'], ['code128', 'order #45/B~', 'order #45/B~'],
  ['ean13', '590123412345', '5901234123457'], ['ean13', '4006381333931', '4006381333931'], ['ean13', '978020137962', '9780201379624'],
  ['ean8', '9638507', '96385074'], ['ean8', '73513537', '73513537'],
  ['upca', '03600029145', '036000291452'], ['upca', '012345678905', '012345678905'],
  ['code39', 'KRADEXO 26', 'KRADEXO 26'], ['code39', 'abc-123.$/+%', 'ABC-123.$/+%'],
  ['itf', '12345678', '12345678'], ['itf', '1234567', '01234567'], ['itf', '00012345678905', '00012345678905'],
];

test('every encoder is read back by an independent decoder', async () => {
  for (const [kind, input, expected] of CASES) {
    const e = encode(kind, input);
    expect(typeof e, `${kind} ${input}`).toBe('object');
    if (typeof e === 'string') continue;
    const r = await zx.readBarcodes(image(e.modules), { formats: [FORMAT[kind].replace('-', '') as never], tryHarder: true });
    expect(r.length, `${kind} ${input} decoded`).toBe(1);
    expect(kind === 'upca' ? r[0].text.replace(/^0(?=\d{12}$)/, '') : r[0].text, `${kind} ${input}`).toBe(expected);
    expect(r[0].format).toBe(FORMAT[kind].replace('-', ''));
  }
});

test('check digits are right and wrong ones are refused', () => {
  expect(eanCheck('400638133393')).toBe(1);
  expect(eanCheck('03600029145')).toBe(2);
  expect(eanCheck('9638507')).toBe(4);
  expect(encode('ean13', '4006381333932')).toContain('should be 1');
  expect(encode('ean13', '12345')).toContain('needs 12 digits');
  expect(encode('ean8', 'abc')).toContain('digits only');
  expect(encode('upca', '03600029145')).toMatchObject({ text: '036000291452' });
  expect(encode('code39', 'a*b')).toContain('cannot hold');
  expect(encode('itf', '12a4')).toContain('digits only');
  expect(encode('code128', 'अ')).toContain('standard keyboard');
  expect(encode('code128', '  ')).toContain('Type the text');
  expect(KINDS).toHaveLength(6);
});

test('barcode pages: generate, download PNG, and the scanner reads it back', async ({ page }) => {
  await page.goto('/business/barcode-generator');
  await page.locator('label:has(span:text-is("Barcode type")) select').selectOption('ean13');
  await page.locator('.tool-box input:not([type=range]):not([type=checkbox])').first().fill('590123412345');
  await expect(page.locator('.result svg')).toHaveCount(1);
  await expect(page.locator('.result')).toContainText('Check digit 7 added');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
  const path = await dl.path();
  await page.goto('/business/barcode-scanner');
  await page.locator('.drop input').setInputFiles(path);
  await expect(page.locator('.result dl')).toContainText('5901234123457', { timeout: 30000 });
  await expect(page.locator('.result dl')).toContainText('EAN13');
  // not a barcode: a clear message
  await page.locator('.drop input').setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('nope') });
  await expect(page.locator('[role=status]').first()).toContainText('No barcode found');
});
