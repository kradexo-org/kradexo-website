// PDF to Word: read text with pdf.js, rebuild paragraphs with pdfLayout, write the Word file with `docx`.
// Also the small check that tells a .docx apart, for Word to PDF.
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { blocks, bodySize, fontStyle, type Block, type Item, type Page } from './pdfLayout';
import { render } from './pdf';

const PT_TWIP = 20;

/** Every page's text pieces with their position, size and bold/italic, read with pdf.js. */
export async function textPages(doc: PDFDocumentProxy, onPage?: (n: number) => void): Promise<Page[] & { serif?: boolean }> {
  const pages: Page[] & { serif?: boolean } = [];
  let serif = 0, sans = 0;
  for (let n = 1; n <= doc.numPages; n++) {
    onPage?.(n);
    const page = await doc.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    await page.getOperatorList(); // fonts load here, so bold and italic can be read
    const styles = new Map<string, { bold: boolean; italic: boolean }>();
    const items: Item[] = [];
    for (const raw of tc.items) {
      if (!('str' in raw)) continue;
      const t = raw.transform as number[];
      const size = Math.hypot(t[2], t[3]) || Math.abs(t[3]) || raw.height || 10;
      if (!styles.has(raw.fontName)) {
        // pdf.js flags the font as bold or italic; the font name (e.g. "Calibri-Bold") is the fallback
        let st = fontStyle(raw.fontName);
        try {
          const f = page.commonObjs.get(raw.fontName) as { name?: unknown; bold?: unknown; black?: unknown; italic?: unknown } | undefined;
          const byName = fontStyle(typeof f?.name === 'string' ? f.name : '');
          st = { bold: !!f?.bold || !!f?.black || byName.bold, italic: !!f?.italic || byName.italic };
        } catch { /* font not loaded: keep the guess from its id */ }
        styles.set(raw.fontName, st);
      }
      const style = styles.get(raw.fontName)!;
      if (/serif/i.test(tc.styles[raw.fontName]?.fontFamily ?? '') && !/sans/i.test(tc.styles[raw.fontName]?.fontFamily ?? '')) serif += raw.str.length; else sans += raw.str.length;
      // pdf.js y is from the bottom of the page; keep it so higher = earlier
      items.push({ str: raw.str, x: t[4], y: t[5], w: raw.width, size, ...style });
    }
    pages.push({ width: vp.width, height: vp.height, items });
    page.cleanup();
  }
  pages.serif = serif > sans;
  return pages;
}

export type Built = { blob: Blob; paragraphs: number; words: number; scanned: boolean };

/** Editable Word file: paragraphs and headings rebuilt from the text, one Word page break per PDF page. */
export async function editableDocx(pages: Page[] & { serif?: boolean }, title: string): Promise<Built> {
  const D = await import('docx');
  const body = bodySize(pages);
  const H = { h1: D.HeadingLevel.HEADING_1, h2: D.HeadingLevel.HEADING_2, h3: D.HeadingLevel.HEADING_3 } as const;
  const A = { left: D.AlignmentType.LEFT, center: D.AlignmentType.CENTER, right: D.AlignmentType.RIGHT } as const;
  const children: InstanceType<typeof D.Paragraph>[] = [];
  let paragraphs = 0, words = 0;
  const all = pages.map(p => blocks(p, body));
  all.forEach((bs, i) => {
    bs.forEach((b: Block, j) => {
      paragraphs++;
      words += b.runs.map(r => r.text).join('').split(/\s+/).filter(Boolean).length;
      children.push(new D.Paragraph({
        heading: b.kind === 'p' ? undefined : H[b.kind],
        alignment: A[b.align],
        pageBreakBefore: i > 0 && j === 0,
        indent: b.indent > 4 && b.kind === 'p' ? { left: Math.round(Math.min(b.indent, 200) * PT_TWIP) } : undefined,
        spacing: { after: b.kind === 'p' ? 160 : 120 },
        children: b.runs.map(r => new D.TextRun({
          text: r.text, bold: r.bold || undefined, italics: r.italic || undefined,
          // Headings keep Word's heading size; body text keeps the PDF's size
          size: b.kind === 'p' ? Math.round(r.size * 2) : undefined,
        })),
      }));
    });
    if (!bs.length && i > 0) children.push(new D.Paragraph({ pageBreakBefore: true, children: [] }));
  });
  const first = pages[0] ?? { width: 595, height: 842 };
  const doc = new D.Document({
    creator: 'Kradexo', title,
    // Fonts every computer has, matched to the PDF's look
    styles: { default: { document: { run: { font: pages.serif ? 'Times New Roman' : 'Arial', size: Math.round(body * 2) } }, heading1: { run: { font: pages.serif ? 'Times New Roman' : 'Arial' } }, heading2: { run: { font: pages.serif ? 'Times New Roman' : 'Arial' } }, heading3: { run: { font: pages.serif ? 'Times New Roman' : 'Arial' } } } },
    sections: [{
      properties: { page: { size: { width: Math.round(first.width * PT_TWIP), height: Math.round(first.height * PT_TWIP) }, margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } },
      children: children.length ? children : [new D.Paragraph({ children: [] })],
    }],
  });
  return { blob: await D.Packer.toBlob(doc), paragraphs, words, scanned: words === 0 };
}

/** Exact-look Word file: each PDF page as a picture filling a page of the same size. */
export async function pictureDocx(doc: PDFDocumentProxy, title: string, dpi = 150, onPage?: (n: number) => void): Promise<Built> {
  const D = await import('docx');
  const sections = [];
  const canvas = document.createElement('canvas');
  for (let n = 1; n <= doc.numPages; n++) {
    onPage?.(n);
    const page = await doc.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    await render(doc, n, dpi / 72, canvas);
    const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, 'image/jpeg', 0.85));
    if (!blob) throw new Error('empty');
    const data = new Uint8Array(await blob.arrayBuffer());
    sections.push({
      properties: { page: { size: { width: Math.round(vp.width * PT_TWIP), height: Math.round(vp.height * PT_TWIP) }, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } },
      children: [new D.Paragraph({ spacing: { before: 0, after: 0 }, children: [new D.ImageRun({ type: 'jpg', data, transformation: { width: Math.round((vp.width * 96) / 72) - 1, height: Math.round((vp.height * 96) / 72) - 2 } })] })],
    });
  }
  canvas.width = canvas.height = 0;
  const out = new D.Document({ creator: 'Kradexo', title, sections });
  return { blob: await D.Packer.toBlob(out), paragraphs: 0, words: 0, scanned: false };
}

/** What kind of Word file this is, from its first bytes. */
export function wordKind(b: Uint8Array): 'docx' | 'doc' | 'other' {
  if (b[0] === 0x50 && b[1] === 0x4b) return 'docx';
  if ([0xd0, 0xcf, 0x11, 0xe0].every((v, i) => b[i] === v)) return 'doc';
  return 'other';
}
