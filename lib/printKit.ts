// Shared helpers for tools that print: a hidden frame with the print dialog (which also saves as PDF), and canvases to a PDF.
import { download, toBlob } from './imageTools';

export function printHtml(title: string, body: string, css: string, page = 'A4') {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  f.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${title.replace(/[<>&]/g, '')}</title><style>@page{size:${page};margin:0}html,body{margin:0}*{box-sizing:border-box}body{font-family:system-ui,Arial,sans-serif}${css}</style></head><body>${body}</body></html>`;
  f.onload = () => { setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => f.remove(), 60000); }, 400); };
  document.body.appendChild(f);
}

export async function printCanvases(cs: HTMLCanvasElement[], wMm: number, hMm: number, title: string) {
  const urls = await Promise.all(cs.map(async c => URL.createObjectURL(await toBlob(c, 'image/png'))));
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  f.srcdoc = `<!doctype html><title>${title}</title><style>@page{size:${wMm}mm ${hMm}mm;margin:0}html,body{margin:0}img{display:block;width:${wMm}mm;height:${hMm}mm;page-break-after:always}</style>${urls.map(u => `<img src="${u}">`).join('')}`;
  f.onload = () => { setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => { f.remove(); urls.forEach(u => URL.revokeObjectURL(u)); }, 60000); }, 400); };
  document.body.appendChild(f);
}

export async function canvasesToPdf(cs: HTMLCanvasElement[], wMm: number, hMm: number, name: string) {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const pt = (mm: number) => (mm / 25.4) * 72;
  for (const c of cs) {
    const page = doc.addPage([pt(wMm), pt(hMm)]);
    const img = await doc.embedJpg(new Uint8Array(await (await toBlob(c, 'image/jpeg', 0.95)).arrayBuffer()));
    page.drawImage(img, { x: 0, y: 0, width: pt(wMm), height: pt(hMm) });
  }
  download(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), name);
}
