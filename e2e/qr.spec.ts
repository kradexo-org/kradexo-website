import { expect, test } from '@playwright/test';
import { batchItems, contrast, describe, parseCsv, payload, svg, type Style } from '../lib/qr';

const style: Style = { size: 256, margin: 4, level: 'M', fg: '#000000', bg: '#ffffff', logo: null, logoScale: 0.22 };

test('payloads follow the formats phones understand, with escaping', () => {
  expect(payload('url', { url: 'kradexo.com' })).toBe('https://kradexo.com');
  expect(payload('url', { url: 'ftp://x.y' })).toBe('ftp://x.y');
  expect(payload('wifi', { ssid: 'My;Net', password: 'a"b', auth: 'WPA', hidden: '1' })).toBe('WIFI:T:WPA;S:My\\;Net;P:a\\"b;H:true;;');
  expect(payload('wifi', { ssid: 'Open', auth: 'nopass', password: 'ignored' })).toBe('WIFI:T:nopass;S:Open;;');
  expect(payload('wifi', { ssid: ' ' })).toBe('');
  expect(payload('email', { to: 'a@b.c', subject: 'Hi there', body: 'x&y' })).toBe('mailto:a@b.c?subject=Hi%20there&body=x%26y');
  expect(payload('sms', { tel: '+91 98765-43210', message: 'ok' })).toBe('SMSTO:+919876543210:ok');
  expect(payload('phone', { tel: '(022) 1234' })).toBe('tel:0221234');
  const card = payload('vcard', { first: 'Asha', last: 'Rao', org: 'A, B', tel: '+91 1' });
  expect(card).toContain('N:Rao;Asha;;;\nFN:Asha Rao\nORG:A\\, B\nTEL;TYPE=CELL:+911');
});

test('scanned text is described back in parts', () => {
  const wifi = describe(payload('wifi', { ssid: 'Café; "Home"', password: 'p:w;d', auth: 'WPA' }));
  expect(wifi.kind).toBe('Wi-Fi network');
  expect(wifi.parts.slice(0, 2)).toEqual([['Network', 'Café; "Home"'], ['Password', 'p:w;d']]);
  const card = describe(payload('vcard', { first: 'Asha', last: 'Rao', site: 'https://kradexo.com', tel: '+91 1' }));
  expect(card.parts).toEqual(expect.arrayContaining([['Name', 'Asha Rao'], ['Website', 'https://kradexo.com'], ['Phone', '+911']]));
  expect(describe('mailto:a@b.c?subject=Hi').parts).toEqual([['To', 'a@b.c'], ['Subject', 'Hi']]);
  expect(describe('https://x.y').link).toBe('https://x.y');
  expect(describe('javascript:alert(1)').link).toBeUndefined();
});

test('CSV: quotes, commas, tabs, header row and duplicate names', () => {
  expect(parseCsv('a,"b, c"\n"say ""hi""",d\r\n\n')).toEqual([['a', 'b, c'], ['say "hi"', 'd']]);
  expect(parseCsv('x\ty')).toEqual([['x', 'y']]);
  expect(batchItems('url,name\nhttps://a.com,Shop\nhttps://b.com,Shop\nPlain text')).toEqual([
    { text: 'https://a.com', name: 'shop' }, { text: 'https://b.com', name: 'shop-2' }, { text: 'Plain text', name: 'plain-text' },
  ]);
});

test('SVG is one path, sized, and flags low contrast', () => {
  const out = svg('hello', style);
  expect(out).toMatch(/^<svg [^>]*viewBox="0 0 29 29" width="256" height="256"/);
  expect(out.match(/<path/g)).toHaveLength(1);
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0);
  expect(contrast('#dddddd', '#ffffff')).toBeLessThan(2);
});

test('generator: every export works, and the PNG reads back in the scanner', async ({ page }) => {
  await page.goto('/business/qr-code-generator');
  await page.locator('#qr-url-url').fill('https://kradexo.com/business');
  await expect(page.locator('#qr-check')).toContainText('Scan test passed');

  const [png] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
  expect(png.suggestedFilename()).toBe('kradexo-com-business.png');
  const pngPath = test.info().outputPath('code.png');
  await png.saveAs(pngPath);
  const [svgDl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'SVG', exact: true }).click()]);
  expect(Buffer.concat(await (await svgDl.createReadStream()).toArray()).toString()).toMatch(/^<svg /);
  const [pdfDl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'PDF', exact: true }).click()]);
  const pdf = Buffer.concat(await (await pdfDl.createReadStream()).toArray()).toString('latin1');
  expect(pdf.startsWith('%PDF-1.4')).toBe(true);
  expect(pdf.trimEnd().endsWith('%%EOF')).toBe(true);

  // Saved to history, and too much text gives a clear message
  await expect(page.locator('.qr-history li')).toHaveCount(1);
  await page.getByRole('tab', { name: 'Text' }).click();
  await page.locator('#qr-text-text').fill('x'.repeat(5000));
  await expect(page.locator('.qr-empty')).toContainText('too much for one QR code');

  await page.goto('/business/qr-code-scanner');
  await page.locator('#qr-scan-file').setInputFiles(pngPath);
  await expect(page.locator('#qr-kind')).toHaveText('✓ Web link');
  await expect(page.locator('#qr-result')).toHaveText('https://kradexo.com/business');
  await expect(page.getByRole('link', { name: 'Open link' })).toHaveAttribute('href', 'https://kradexo.com/business');
});

test('batch: a CSV list becomes a ZIP of codes, bad rows are named', async ({ page }) => {
  await page.goto('/business/qr-code-generator');
  await page.getByRole('button', { name: 'Batch from CSV' }).click();
  await page.locator('#qr-csv').fill(`content,name\nhttps://a.com,first\nhello,second\n${'y'.repeat(4000)},big`);
  await page.getByRole('button', { name: 'Make codes' }).click();
  await expect(page.getByText('2 of 3 codes ready')).toBeVisible();
  await expect(page.locator('.qr-thumbs figure.bad')).toContainText('too much');
  const [z] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNGs (ZIP)' }).click()]);
  const zip = Buffer.concat(await (await z.createReadStream()).toArray());
  expect(zip.subarray(0, 2).toString()).toBe('PK');
  expect(zip.toString('latin1')).toContain('first.png');
  expect(zip.toString('latin1')).toContain('second.png');
});

test('colours can be typed as hex codes and stay in step with the picker', async ({ page }) => {
  await page.goto('/business/qr-code-generator');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const hex = page.locator('#qr-fg-hex');
  const picker = page.locator('#qr-fg');
  await hex.fill('#1e3a8a');
  await expect(picker).toHaveValue('#1e3a8a');
  await hex.fill('C41');
  await expect(picker).toHaveValue('#cc4411');
  await hex.fill('#12');
  await expect(hex).toHaveAttribute('aria-invalid', 'true');
  await expect(picker).toHaveValue('#cc4411');
  await hex.blur();
  await expect(hex).toHaveValue('#cc4411');
  await page.getByRole('button', { name: 'Swap colours' }).click();
  await expect(page.locator('#qr-bg-hex')).toHaveValue('#cc4411');
  await expect(hex).toHaveValue('#ffffff');
  // Light-on-dark (inverted) codes are not read back by the scan test (jsQR cannot read them here), so swap back and check the normal order
  await page.getByRole('button', { name: 'Swap colours' }).click();
  await expect(page.locator('#qr-check')).toContainText('Scan test passed');
});
