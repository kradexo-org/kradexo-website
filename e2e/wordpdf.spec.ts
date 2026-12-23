import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { blocks, bodySize, textOf, type Item } from '../lib/pdfLayout';
import * as D from 'docx';

// One file out of a ZIP (a .docx is a ZIP), by name
function unzip(buf: Buffer, name: string): Buffer | null {
  for (let i = buf.lastIndexOf('PK\x05\x06', buf.length, 'latin1'), n = buf.readUInt16LE(i + 10), at = buf.readUInt32LE(i + 16); n > 0; n--) {
    const len = buf.readUInt16LE(at + 28), extra = buf.readUInt16LE(at + 30), comment = buf.readUInt16LE(at + 32);
    const file = buf.toString('utf8', at + 46, at + 46 + len);
    if (file === name) {
      const local = buf.readUInt32LE(at + 42), size = buf.readUInt32LE(at + 20), method = buf.readUInt16LE(at + 10);
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + size);
      return method === 8 ? inflateRawSync(data) : Buffer.from(data);
    }
    at += 46 + len + extra + comment;
  }
  return null;
}
const zipList = (buf: Buffer) => { const out: string[] = []; for (let i = buf.indexOf('PK\x01\x02', 0, 'latin1'); i >= 0; i = buf.indexOf('PK\x01\x02', i + 4, 'latin1')) out.push(buf.toString('utf8', i + 46, i + 46 + buf.readUInt16LE(i + 28))); return out; };
// Paragraphs of document.xml as [style, text]
const paras = (xml: string) => [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(m => [m[0].match(/w:pStyle w:val="([^"]+)"/)?.[1] ?? '', [...m[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(t => t[1]).join('')] as const).filter(([, t]) => t);

const W = 'The quick brown fox jumps over the lazy dog while the busy farmer counts';
async function report(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const p1 = doc.addPage([595, 842]);
  const title = 'Quarterly Report';
  p1.drawText(title, { x: (595 - bold.widthOfTextAtSize(title, 24)) / 2, y: 770, size: 24, font: bold });
  p1.drawText('Summary', { x: 72, y: 720, size: 15, font: bold });
  // A paragraph wrapped over three lines, the last one short, then a second paragraph
  const lines = [`${W} his sheep and goats in the`, `${W} his cows before the long`, 'evening rain.'];
  lines.forEach((l, i) => p1.drawText(l, { x: 72, y: 690 - i * 14, size: 11, font: reg }));
  p1.drawText('A second paragraph starts after a gap.', { x: 72, y: 640, size: 11, font: reg });
  p1.drawText('Important:', { x: 72, y: 610, size: 11, font: bold });
  p1.drawText(' read before signing.', { x: 72 + bold.widthOfTextAtSize('Important:', 11), y: 610, size: 11, font: reg });
  const p2 = doc.addPage([595, 842]);
  p2.drawText('Page two text lives here.', { x: 72, y: 770, size: 11, font: reg });
  return Buffer.from(await doc.save());
}

test.describe('PDF layout reader', () => {
  const it = (str: string, x: number, y: number, size = 11, bold = false, w = str.length * size * 0.5): Item => ({ str, x, y, w, size, bold, italic: false });
  test('joins wrapped lines, finds headings, centred titles, lists and hyphenated words', () => {
    const items = [
      it('Annual Plan', 250, 800, 24, true, 120),
      it('Goals', 72, 760, 14, true),
      it('We will grow the farm and sell more milk to the town co-', 72, 740, 11, false, 450),
      it('operative every single morning this year without fail.', 72, 726, 11, false, 450),
      it('Short end.', 72, 712),
      it('Next paragraph here.', 72, 690),
      it('• first point', 72, 668),
      it('• second point', 72, 654),
    ];
    const page = { width: 595, height: 842, items };
    const bs = blocks(page, bodySize([page]));
    expect(bs.map(b => b.kind)).toEqual(['h1', 'h2', 'p', 'p', 'p', 'p']);
    expect(bs[0].align).toBe('center');
    expect(textOf([bs[2]])).toBe('We will grow the farm and sell more milk to the town cooperative every single morning this year without fail. Short end.');
    expect(bs[4].list && bs[5].list).toBe(true);
  });

  test('pieces on one line are joined with spaces only where there is a gap', () => {
    const page = { width: 595, height: 842, items: [it('Hel', 72, 700, 11, false, 16), it('lo', 88, 700, 11, false, 10), it('world', 104, 700, 11, false, 28)] };
    expect(textOf(blocks(page, 11))).toBe('Hello world');
  });
});

test.describe('PDF to Word', () => {
  test('editable mode rebuilds headings, paragraphs, bold and page breaks', async ({ page }) => {
    await page.goto('/files/pdf-to-word');
    await page.locator('#p2w-file').setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: await report() });
    await page.getByRole('button', { name: 'Convert to Word' }).click();
    await expect(page.locator('.result')).toContainText('report.docx');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download Word file' }).click()]);
    expect(dl.suggestedFilename()).toBe('report.docx');
    const xml = unzip(readFileSync((await dl.path())!), 'word/document.xml')!.toString();
    const ps = paras(xml);
    expect(ps[0]).toEqual(['Heading1', 'Quarterly Report']);
    expect(ps[1]).toEqual(['Heading2', 'Summary']);
    expect(ps[2][1]).toBe(`${W} his sheep and goats in the ${W} his cows before the long evening rain.`);
    expect(ps[3][1]).toBe('A second paragraph starts after a gap.');
    expect(ps[4][1]).toBe('Important: read before signing.');
    expect(ps[5][1]).toBe('Page two text lives here.');
    expect(xml).toContain('<w:jc w:val="center"/>');
    expect(xml).toContain('<w:pageBreakBefore/>');
    expect(xml).toMatch(/<w:b\/>[\s\S]*?Important:/);
  });

  test('a PDF printed from Chrome keeps headings, alignment, bold, italic and its sans-serif look', async ({ page }) => {
    await page.setContent(`<body style="font-family:Arial;margin:60px;font-size:11pt;line-height:1.4">
      <h1 style="text-align:center;font-size:22pt">Service Agreement</h1><p style="text-align:right">Pune, 23 December 2026</p>
      <h2 style="font-size:15pt">1. Scope of work</h2>
      <p>The provider will design, build and launch a taxi booking app for Android and iOS, including the rider app, the driver app and an admin dashboard. Work starts on <b>5 January 2027</b> and the first release is planned for <i>30 March 2027</i>, subject to feedback.</p>
      <p>Any feature not listed is outside this agreement.</p></body>`);
    const buffer = await page.pdf({ format: 'A4' });
    await page.goto('/files/pdf-to-word');
    await page.locator('#p2w-file').setInputFiles({ name: 'agreement.pdf', mimeType: 'application/pdf', buffer });
    await page.getByRole('button', { name: 'Convert to Word' }).click();
    await expect(page.locator('.result')).toContainText('5 paragraphs');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download Word file' }).click()]);
    const xml = unzip(readFileSync((await dl.path())!), 'word/document.xml')!.toString();
    const ps = paras(xml);
    expect(ps.map(p => p[0])).toEqual(['Heading1', '', 'Heading2', '', '']);
    expect(ps[3][1]).toContain('admin dashboard. Work starts on 5 January 2027 and the first release');
    expect(xml).toMatch(/<w:b\/>(?:(?!<\/w:r>)[^])*?<w:t[^>]*>5 January 2027 ?<\/w:t>/);
    expect(xml).toMatch(/<w:i\/>(?:(?!<\/w:r>)[^])*?<w:t[^>]*>30 March 2027 ?<\/w:t>/);
    expect(xml).toContain('<w:jc w:val="right"/>');
    expect(unzip(readFileSync((await dl.path())!), 'word/styles.xml')!.toString()).toContain('w:ascii="Arial"');
  });

  test('exact look puts each page in as a picture', async ({ page }) => {
    await page.goto('/files/pdf-to-word');
    await page.locator('#p2w-file').setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: await report() });
    await page.getByRole('button', { name: 'Exact look', exact: true }).click();
    await page.getByRole('button', { name: 'Convert to Word' }).click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download Word file' }).click()]);
    expect(zipList(readFileSync((await dl.path())!)).filter(n => n.startsWith('word/media/'))).toHaveLength(2);
  });

  test('a scanned PDF with no text suggests exact look', async ({ page }) => {
    const doc = await PDFDocument.create();
    doc.addPage([300, 400]).drawRectangle({ x: 20, y: 20, width: 200, height: 300, color: rgb(0.2, 0.4, 0.8) });
    await page.goto('/files/pdf-to-word');
    await page.locator('#p2w-file').setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
    await page.getByRole('button', { name: 'Convert to Word' }).click();
    await expect(page.locator('.result')).toContainText('no text to read');
    await page.getByRole('button', { name: 'Use Exact look instead' }).click();
    await expect(page.getByRole('button', { name: 'Exact look', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});

async function lease(): Promise<Buffer> {
  const cell = (t: string) => new D.TableCell({ children: [new D.Paragraph(t)] });
  const doc = new D.Document({ sections: [{ children: [
    new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, children: [new D.TextRun('Tenancy Agreement')] }),
    new D.Paragraph({ children: [new D.TextRun({ text: 'This agreement is made between ', size: 24 }), new D.TextRun({ text: 'the owner', bold: true, size: 24 }), new D.TextRun({ text: ' and the tenant.', size: 24 })] }),
    new D.Table({ rows: [new D.TableRow({ children: [cell('Rent'), cell('₹18,000 a month')] }), new D.TableRow({ children: [cell('Deposit'), cell('₹50,000')] })] }),
    new D.Paragraph({ children: [new D.PageBreak(), new D.TextRun('Signatures on page two.')] }),
  ] }] });
  return Buffer.from(await D.Packer.toBuffer(doc));
}

test.describe('Word to PDF', () => {
  test('previews a .docx and downloads a PDF with one page per Word page', async ({ page }) => {
    await page.goto('/files/word-to-pdf');
    await page.locator('#w2p-file').setInputFiles({ name: 'lease.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: await lease() });
    const preview = page.locator('.w2p-preview');
    await expect(preview).toContainText('Tenancy Agreement');
    await expect(preview).toContainText('₹18,000 a month');
    await expect(preview.locator('section.docx')).toHaveCount(2);
    await expect(page.locator('.drop')).toContainText('2 pages');
    await page.getByRole('button', { name: 'Download PDF directly' }).click();
    await expect(page.locator('.result')).toContainText('lease.pdf');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download PDF' }).click()]);
    expect(dl.suggestedFilename()).toBe('lease.pdf');
    const pdf = await PDFDocument.load(readFileSync((await dl.path())!));
    expect(pdf.getPageCount()).toBe(2);
    expect(Math.round(pdf.getPage(0).getWidth())).toBeGreaterThan(580);
  });

  test('Save as PDF prints only the document, at the Word page size', async ({ page }) => {
    await page.goto('/files/word-to-pdf');
    await page.locator('#w2p-file').setInputFiles({ name: 'lease.docx', mimeType: 'application/octet-stream', buffer: await lease() });
    await expect(page.locator('.w2p-preview')).toContainText('Tenancy Agreement');
    await page.evaluate(() => { (window as unknown as { printed: number }).printed = 0; });
    await page.getByRole('button', { name: 'Save as PDF' }).click();
    const frame = page.locator('iframe[aria-hidden=true]');
    await expect(frame).toHaveCount(1);
    const html = await frame.evaluate((f: HTMLIFrameElement) => f.contentDocument!.documentElement.outerHTML);
    expect(html).toContain('Tenancy Agreement');
    expect(html).toMatch(/@page\{size:\d+(\.\d+)?px \d+(\.\d+)?px;margin:0\}/);
    expect(html).not.toContain('site-header');
  });

  test('explains old .doc files and files that are not Word documents', async ({ page }) => {
    await page.goto('/files/word-to-pdf');
    await page.locator('#w2p-file').setInputFiles({ name: 'old.doc', mimeType: 'application/msword', buffer: Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0]) });
    await expect(page.locator('.result')).toContainText('save it as .docx');
    await page.locator('#w2p-file').setInputFiles({ name: 'notes.docx', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    await expect(page.locator('.result')).toContainText('is not a Word (.docx) file');
  });
});
