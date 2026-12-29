import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// A tiny solid-colour PNG, made here so tests need no internet
function png(w: number, h: number, [r, g, b]: [number, number, number]): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf: Buffer) => { let c = 0xffffffff; for (const x of buf) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type: string, data: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.concat(Array.from({ length: h }, () => Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: w }, () => [r, g, b]).flat())])));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const size = (buf: Buffer) => (buf[0] === 0x89 ? [buf.readUInt32BE(16), buf.readUInt32BE(20)] : null);

async function setCode(page: Page, code: string) {
  await page.locator('.svg-code').fill(code);
}
// Colour of one pixel of the image shown in the PNG panel
const pixel = (page: Page, fx: number, fy: number) => page.locator('.svg-png img').evaluate(async (img: HTMLImageElement, [x, y]) => {
  await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const ctx = c.getContext('2d')!; ctx.drawImage(img, 0, 0);
  return [...ctx.getImageData(Math.floor(img.naturalWidth * x), Math.floor(img.naturalHeight * y), 1, 1).data];
}, [fx, fy]);

const SQUARE = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50" viewBox="0 0 100 50"><rect width="100" height="50" fill="#ff0000"/></svg>';

test.describe('SVG workspace', () => {
  test('viewer shows the sample, its details, and points at the broken line', async ({ page }) => {
    await page.goto('/files/svg-viewer');
    await expect(page.locator('.svg-stage img')).toHaveJSProperty('complete', true);
    await expect(page.locator('.result')).toContainText('240 × 240 px');
    await expect(page.locator('.result')).toContainText('1 path · 2 shapes');
    await setCode(page, '<svg xmlns="http://www.w3.org/2000/svg">\n<rect width="10">\n</svg>');
    const status = page.locator('.svg-status');
    await expect(status).toContainText('Line 3');
    await status.getByRole('button').click();
    expect(await page.locator('.svg-code').evaluate((t: HTMLTextAreaElement) => t.value.slice(t.selectionStart, t.selectionEnd))).toBe('</svg>');
    await setCode(page, 'hello');
    await expect(status).toContainText('not SVG code');
  });

  test('switching tabs changes the address and heading but keeps the SVG, without a reload', async ({ page }) => {
    await page.goto('/files/svg-viewer');
    await setCode(page, SQUARE);
    await page.evaluate(() => { (window as unknown as { stay: number }).stay = 1; });
    for (const [tab, path, h1] of [['PNG', '/files/svg-to-png', 'SVG to PNG'], ['Data URI', '/files/svg-to-data-uri', 'SVG to Data URI'], ['React', '/files/svg-to-react', 'SVG to React'], ['React Native', '/files/svg-to-react-native', 'SVG to React Native'], ['Preview', '/files/svg-viewer', 'SVG Viewer']]) {
      await page.locator('.svg-tabs').getByRole('link', { name: tab, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(page.locator('h1')).toHaveText(h1);
      await expect(page.locator('.svg-tabs [aria-current=page]')).toHaveText(tab);
      await expect(page.locator('.svg-code')).toHaveValue(SQUARE);
    }
    expect(await page.evaluate(() => (window as unknown as { stay?: number }).stay)).toBe(1);
    // A fresh load of another tab keeps it too
    await page.goto('/files/svg-to-png');
    await expect(page.locator('.svg-code')).toHaveValue(SQUARE);
  });

  test('PNG: scale, exact size with the shape kept, JPEG background and download', async ({ page }) => {
    await page.goto('/files/svg-to-png');
    await setCode(page, SQUARE);
    await page.getByRole('button', { name: '4x' }).click();
    await expect(page.locator('.result')).toContainText('400 × 200 px');
    await page.getByLabel('Width in pixels').fill('300');
    await expect(page.getByLabel('Height in pixels')).toHaveValue('150');
    await page.getByLabel('Height in pixels').fill('60');
    await expect(page.getByLabel('Width in pixels')).toHaveValue('120');
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
    expect(dl.suggestedFilename()).toBe('image.png');
    expect(size(readFileSync((await dl.path())!))).toEqual([120, 60]);
    expect(await pixel(page, 0.5, 0.5)).toEqual([255, 0, 0, 255]);

    // A transparent SVG saved as JPEG gets the background colour
    await setCode(page, '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle cx="20" cy="20" r="4" fill="#000"/></svg>');
    await page.getByLabel('Format').selectOption('jpeg');
    await expect(page.getByRole('button', { name: 'Transparent' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Download JPEG' })).toBeEnabled();
    const [jpg] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download JPEG' }).click()]);
    expect(jpg.suggestedFilename()).toBe('image.jpg');
    expect(readFileSync((await jpg.path())!).subarray(0, 2)).toEqual(Buffer.from([0xff, 0xd8]));
    const corner = await pixel(page, 0.05, 0.05);
    expect(corner.slice(0, 3).every(v => v > 245)).toBe(true);
  });

  test('PNG includes linked images and @import CSS, and names what it could not fetch', async ({ page }) => {
    await page.route('https://images.example.test/**', r => r.fulfill({ body: png(4, 4, [0, 0, 255]), contentType: 'image/png', headers: { 'access-control-allow-origin': '*' } }));
    await page.route('https://css.example.test/**', r => r.fulfill({ body: '.paint{fill:#00ff00}', contentType: 'text/css', headers: { 'access-control-allow-origin': '*' } }));
    // A refused cross-site download fails like a network error, so abort stands in for it
    await page.route('https://locked.example.test/**', r => r.abort());
    await page.goto('/files/svg-to-png');
    await setCode(page, `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100">
      <style>@import url('https://css.example.test/a.css?x=1&amp;y=2');</style>
      <image href="https://images.example.test/blue.png" width="100" height="100"/>
      <rect class="paint" x="100" width="100" height="100" fill="#000"/>
    </svg>`);
    await expect(page.locator('.svg-warnings')).toContainText('2 outside files were downloaded');
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled();
    expect(await pixel(page, 0.25, 0.5)).toEqual([0, 0, 255, 255]);
    expect(await pixel(page, 0.75, 0.5)).toEqual([0, 255, 0, 255]);

    await setCode(page, '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><image href="https://locked.example.test/x.png" width="100" height="100"/><image href="logo.png" width="10" height="10"/></svg>');
    const warn = page.locator('.svg-warnings [role=alert]');
    await expect(warn).toContainText('Not included in the PNG');
    await expect(warn).toContainText('https://locked.example.test/x.png');
    await expect(warn).toContainText('logo.png');
  });

  test('warns about fonts this device does not have', async ({ page }) => {
    await page.goto('/files/svg-viewer');
    await setCode(page, '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text y="30" font-family="Nope Font XYZ, sans-serif">Hi</text><text y="10" font-family="monospace">ok</text></svg>');
    await expect(page.locator('.svg-warnings')).toContainText('Font not on this device: Nope Font XYZ');
  });

  test('data URI: URL-encoded and Base64 decode back to the SVG, with CSS and HTML snippets', async ({ page }) => {
    await page.goto('/files/svg-to-data-uri');
    const code = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><!-- note --><path d="M0 0h20v20z" fill="#0a0"/><text>50% &amp; 100 #1</text></svg>';
    await setCode(page, code);
    const uri = page.getByRole('textbox', { name: 'Data URI' });
    const encoded = await uri.inputValue();
    expect(encoded.startsWith("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'")).toBe(true);
    expect(encoded).not.toContain('note');
    expect(encoded).not.toMatch(/[#<>"]/);
    const back = decodeURIComponent(encoded.slice('data:image/svg+xml,'.length));
    expect(back).toContain("fill='#0a0'");
    expect(back).toContain('50% &amp; 100 #1');
    await expect(page.getByRole('textbox', { name: 'CSS background' })).toHaveValue(`background-image: url("${encoded}");`);
    await expect(page.getByRole('textbox', { name: 'HTML image' })).toHaveValue(`<img src="${encoded}" width="20" height="20" alt="">`);
    await expect(page.locator('.svg-uri-preview img')).toHaveJSProperty('complete', true);
    expect(await page.locator('.svg-uri-preview img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(20);

    await page.getByRole('button', { name: 'Base64' }).click();
    const b64 = await uri.inputValue();
    expect(b64.startsWith('data:image/svg+xml;base64,')).toBe(true);
    expect(Buffer.from(b64.split(',')[1], 'base64').toString()).toContain('<path d="M0 0h20v20z" fill="#0a0"/>');
    await page.getByLabel('Clean up first').uncheck();
    expect(Buffer.from((await uri.inputValue()).split(',')[1], 'base64').toString()).toContain('<!-- note -->');
  });

  test('React: attributes become React props, options change the code, file named from the SVG', async ({ page }) => {
    await page.goto('/files/svg-to-react');
    await page.locator('#svg-file').setInputFiles({ name: 'arrow-left.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" inkscape:version="1" class="ic" width="24" height="24" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" stroke="#111" stroke-width="2" fill="none" style="stroke-linecap: round" onclick="x()"/></svg>') });
    const out = page.getByRole('textbox', { name: 'React component code' });
    await expect(out).toContainText('export default function ArrowLeft(props: SVGProps<SVGSVGElement>)');
    const code = await out.inputValue();
    expect(code).toContain(`import type { SVGProps } from 'react';`);
    expect(code).toContain('className="ic"');
    expect(code).toContain('strokeWidth="2"');
    expect(code).toContain('style={{ strokeLinecap: "round" }}');
    expect(code).toContain('{...props}>');
    expect(code).not.toContain('inkscape');
    expect(code).not.toContain('onclick');
    await expect(page.locator('.svg-notes')).toContainText('Event attributes');

    await page.getByRole('button', { name: 'JavaScript' }).click();
    await page.getByLabel('Use currentColor').check();
    await page.getByLabel('Remove fixed width and height').check();
    await page.getByLabel('Component name').fill('Back');
    const js = await out.inputValue();
    expect(js).toContain('export default function Back(props) {');
    expect(js).not.toContain('SVGProps');
    expect(js).toContain('stroke="currentColor"');
    expect(js).not.toMatch(/ width="24"/);
    expect(js).toContain('viewBox="0 0 24 24"');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download jsx' }).click()]);
    expect(dl.suggestedFilename()).toBe('Back.jsx');
    expect(readFileSync((await dl.path())!, 'utf8')).toBe(js);
  });

  test('React Native: react-native-svg components and imports, unsupported parts removed with notes', async ({ page }) => {
    await page.goto('/files/svg-to-react-native');
    await page.getByLabel('Component name').fill('');
    await setCode(page, '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><style>.a{fill:red}</style><defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/></linearGradient></defs><circle class="a" cx="5" cy="5" r="4" style="fill:url(#g);stroke-width:1"/><title>Dot</title></svg>');
    const out = page.getByRole('textbox', { name: 'React Native component code' });
    await expect(out).toContainText(`import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';`);
    const code = await out.inputValue();
    expect(code).toContain(`import type { SvgProps } from 'react-native-svg';`);
    expect(code).toContain('export default function ImageIcon(props: SvgProps)');
    expect(code).toContain('<Circle cx="5" cy="5" r="4" fill="url(#g)" strokeWidth="1" />');
    expect(code).not.toContain('<style');
    expect(code).not.toContain('Dot');
    await expect(page.locator('.svg-notes')).toContainText('<style> block is not supported');
    await expect(page.locator('.svg-notes')).toContainText('CSS classes are not supported');
  });

  test('rejects files that are not SVG', async ({ page }) => {
    await page.goto('/files/svg-to-png');
    await page.locator('#svg-file').setInputFiles({ name: 'photo.svg', mimeType: 'image/svg+xml', buffer: png(2, 2, [1, 2, 3]) });
    await expect(page.locator('.svg-status')).toContainText('photo.svg is not an SVG file');
  });
});
