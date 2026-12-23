// PDF tools (Merge, Split, PDF to Image) ke saajha hisaab. Sab browser mein; kuch upload nahi hota.
// pdf-lib nayi PDF banata hai, pdf.js pages ko canvas par banata hai. Dono sirf in pages par load hote hain.
import type { PDFDocumentProxy } from 'pdfjs-dist';

export const MB = 1024 * 1024;
export const bytes = (n: number) => n < MB ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / MB).toFixed(1)} MB`;
export const stem = (name: string) => name.replace(/\.pdf$/i, '') || 'document';

export { parseRanges, pagesOf, rangesText, chunks } from './pages';
export type { Ranges } from './pages';

export class PdfError extends Error {}

const friendly = (e: unknown, name: string): PdfError => {
  const msg = String((e as Error)?.name ?? '') + ' ' + String((e as Error)?.message ?? e);
  if (/password|encrypt/i.test(msg)) return new PdfError(`${name} is password-protected. Remove the password first (open it and print or save it without one), then try again.`);
  return new PdfError(`${name} could not be read. Is it a PDF, and is the file complete?`);
};

// pdf.js ek hi baar load ho. Har PDF ka apna worker, taaki band karne par uski memory chhoot jaye.
let lib: Promise<typeof import('pdfjs-dist')> | null = null;
const pdfjs = () => (lib ??= import('pdfjs-dist'));
const workers = new WeakMap<PDFDocumentProxy, Worker>();

/** Opens a PDF for drawing pages. The bytes are copied, because pdf.js hands its copy to the worker. */
export async function open(data: Uint8Array, name: string): Promise<PDFDocumentProxy> {
  const m = await pdfjs();
  const port = new Worker(new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url), { type: 'module' });
  try {
    const doc = await m.getDocument({ data: data.slice(), worker: m.PDFWorker.create({ port }), fontExtraProperties: true }).promise;
    workers.set(doc, port);
    return doc;
  } catch (e) { port.terminate(); throw friendly(e, name); }
}

/** Frees the document and its worker. */
export async function close(doc: PDFDocumentProxy) {
  await doc.loadingTask.destroy().catch(() => {});
  workers.get(doc)?.terminate();
}

const MAX_PIXELS = 36_000_000; // isse bade canvas phone par fail hote hain

/** Draws one page. `scale` 1 = 72 DPI. A white background is painted so JPGs are not black. */
export async function render(doc: PDFDocumentProxy, page: number, scale: number, canvas = document.createElement('canvas')) {
  const p = await doc.getPage(page);
  let vp = p.getViewport({ scale });
  if (vp.width * vp.height > MAX_PIXELS) vp = p.getViewport({ scale: scale * Math.sqrt(MAX_PIXELS / (vp.width * vp.height)) });
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await p.render({ canvas, viewport: vp }).promise;
  p.cleanup();
  return canvas;
}

/** A small picture of a page, as a JPEG blob URL. */
export async function thumb(doc: PDFDocumentProxy, page: number, width = 120): Promise<string> {
  const p = await doc.getPage(page);
  const base = p.getViewport({ scale: 1 }).width || 600;
  const cv = await render(doc, page, (width * Math.min(2, devicePixelRatio || 1)) / base);
  const blob = await new Promise<Blob | null>(ok => cv.toBlob(ok, 'image/jpeg', 0.8));
  cv.width = cv.height = 0;
  return blob ? URL.createObjectURL(blob) : '';
}

const pdflib = () => import('pdf-lib');

async function load(data: Uint8Array, name: string) {
  const { PDFDocument } = await pdflib();
  try { return await PDFDocument.load(data, { updateMetadata: false }); }
  catch (e) { throw friendly(e, name); }
}

export type Part = { name: string; data: Uint8Array; pages?: number[] };

/** Copies the chosen pages of each part, in order, into one new PDF. */
export async function merge(parts: Part[], title?: string): Promise<Uint8Array> {
  const { PDFDocument } = await pdflib();
  const out = await PDFDocument.create();
  for (const part of parts) {
    const src = await load(part.data, part.name);
    const idx = (part.pages ?? src.getPageIndices().map(i => i + 1)).map(p => p - 1);
    for (const pg of await out.copyPages(src, idx)) out.addPage(pg);
  }
  if (title) out.setTitle(title);
  out.setProducer('Kradexo');
  out.setCreator('Kradexo PDF tools');
  return out.save();
}

/** One new PDF per group of pages, from a single source file. */
export async function split(data: Uint8Array, name: string, groups: number[][]): Promise<Uint8Array[]> {
  const { PDFDocument } = await pdflib();
  const src = await load(data, name);
  const out: Uint8Array[] = [];
  for (const pages of groups) {
    const doc = await PDFDocument.create();
    for (const pg of await doc.copyPages(src, pages.map(p => p - 1))) doc.addPage(pg);
    doc.setProducer('Kradexo');
    out.push(await doc.save());
  }
  return out;
}

export const pdfBlob = (b: Uint8Array) => new Blob([b as BlobPart], { type: 'application/pdf' });

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
