'use client';
import { useEffect, useRef, useState } from 'react';
import * as P from '@/lib/pdf';
import { wordKind } from '@/lib/word';

const MAX = 50 * P.MB;
type Doc = { name: string; size: number; pages: number };
type Out = { url: string; name: string; size: number; pages: number };

// Size of one Word page (a docx-preview <section>), in CSS pixels
const pageSize = (s: HTMLElement) => {
  const cs = getComputedStyle(s);
  const w = parseFloat(cs.width) || 794;
  return { w, h: parseFloat(cs.minHeight) || parseFloat(cs.height) || Math.round(w * 1.4142) };
};

export function WordToPdf() {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [out, setOut] = useState<Out | null>(null);
  const [zoom, setZoom] = useState(1);
  const body = useRef<HTMLDivElement>(null);
  const styles = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const run = useRef(0);

  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  // Shrink the preview to fit the box
  useEffect(() => {
    if (!doc || !box.current) return;
    const fit = () => {
      const first = body.current?.querySelector<HTMLElement>('section.docx');
      if (first && box.current) setZoom(Math.min(1, (box.current.clientWidth - 24) / pageSize(first).w));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [doc]);

  const open = async (f: File | null | undefined) => {
    if (!f) return;
    const id = ++run.current;
    setOut(null); setError(''); setDoc(null);
    if (body.current) body.current.innerHTML = '';
    if (styles.current) styles.current.innerHTML = '';
    if (f.size > MAX) { setError(`${f.name} is ${P.bytes(f.size)}. The limit is 50 MB.`); return; }
    const data = new Uint8Array(await f.arrayBuffer());
    const kind = wordKind(data);
    if (kind === 'doc') { setError(`${f.name} is an old Word 97-2003 (.doc) file. Open it in Word or Google Docs, save it as .docx, and try again.`); return; }
    if (kind !== 'docx') { setError(`${f.name} is not a Word (.docx) file.`); return; }
    setBusy('Opening the Word file…');
    try {
      const { renderAsync } = await import('docx-preview');
      if (id !== run.current) return;
      await renderAsync(data, body.current!, styles.current!, {
        className: 'docx', inWrapper: true, breakPages: true, ignoreLastRenderedPageBreak: false,
        renderHeaders: true, renderFooters: true, renderFootnotes: true, renderEndnotes: true, useBase64URL: true, experimental: true,
      });
      if (id !== run.current) return;
      const pages = body.current!.querySelectorAll('section.docx').length;
      if (!pages) throw new Error('empty');
      setDoc({ name: f.name, size: f.size, pages });
    } catch {
      if (id === run.current) { setError(`${f.name} could not be opened. It may be damaged, password-protected, or not a real Word file.`); if (body.current) body.current.innerHTML = ''; }
    }
    if (id === run.current) setBusy('');
  };

  const sections = () => [...(body.current?.querySelectorAll<HTMLElement>('section.docx') ?? [])];

  // The browser's print: selectable text and a small file. Printed from its own iframe so the rest of the site is left out.
  const print = () => {
    const secs = sections();
    if (!secs.length || !doc) return;
    const { w, h } = pageSize(secs[0]);
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.append(frame);
    const d = frame.contentDocument!;
    d.open();
    d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${P.stem(doc.name).replace(/</g, '&lt;')}</title>${styles.current!.innerHTML}
<style>@page{size:${w}px ${h}px;margin:0}html,body{margin:0;padding:0;background:#fff}
.docx-wrapper{background:none!important;padding:0!important;display:block!important}
.docx-wrapper>section.docx{box-shadow:none!important;margin:0!important;break-after:page;page-break-after:always}
.docx-wrapper>section.docx:last-child{break-after:auto;page-break-after:auto}</style></head><body>${body.current!.innerHTML}</body></html>`);
    d.close();
    const go = () => {
      frame.contentWindow!.focus();
      frame.contentWindow!.print();
      setTimeout(() => frame.remove(), 60_000);
    };
    // Pictures and fonts must be ready before the print dialog takes its snapshot
    Promise.all([...d.images].map(i => (i.complete ? null : new Promise(ok => { i.onload = i.onerror = ok; }))))
      .then(() => (d.fonts ? d.fonts.ready : null)).then(go, go);
  };

  // Direct PDF: a picture of each page, joined with pdf-lib
  const direct = async () => {
    const secs = sections();
    if (!secs.length || !doc) return;
    const id = ++run.current;
    setOut(null); setError('');
    const old = zoom;
    setZoom(1);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const [{ default: html2canvas }, { PDFDocument }] = await Promise.all([import('html2canvas-pro'), import('pdf-lib')]);
      const pdf = await PDFDocument.create();
      pdf.setTitle(P.stem(doc.name));
      pdf.setProducer('Kradexo');
      const scale = 2;
      for (const [i, s] of secs.entries()) {
        if (id !== run.current) return;
        setBusy(`Drawing page ${i + 1} of ${secs.length}…`);
        const { w, h } = pageSize(s);
        const shot = await html2canvas(s, { scale, backgroundColor: '#ffffff', logging: false, useCORS: true });
        // A section taller than one page is cut into page-height slices
        const sliceH = Math.round(h * scale);
        for (let top = 0; top < shot.height - 4; top += sliceH) {
          const part = document.createElement('canvas');
          part.width = shot.width;
          part.height = Math.min(sliceH, shot.height - top);
          const ctx = part.getContext('2d')!;
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, part.width, part.height);
          ctx.drawImage(shot, 0, -top);
          const jpg = await new Promise<Blob | null>(ok => part.toBlob(ok, 'image/jpeg', 0.9));
          if (!jpg) throw new Error('empty');
          const img = await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
          const pw = w * 0.75, ph = h * 0.75; // CSS px to PDF points
          const page = pdf.addPage([pw, ph]);
          page.drawImage(img, { x: 0, y: ph - (part.height / scale) * 0.75, width: pw, height: (part.height / scale) * 0.75 });
          part.width = part.height = 0;
        }
        shot.width = shot.height = 0;
      }
      const blob = P.pdfBlob(await pdf.save());
      if (id !== run.current) return;
      setOut({ url: URL.createObjectURL(blob), name: `${P.stem(doc.name.replace(/\.docx$/i, ''))}.pdf`, size: blob.size, pages: pdf.getPageCount() });
    } catch {
      if (id === run.current) setError('The PDF could not be made. Use Save as PDF instead.');
    } finally {
      setZoom(old);
      if (id === run.current) setBusy('');
    }
  };

  return (
    <div className="tool-box ft pdf">
      <label className="drop ft-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); open(e.dataTransfer.files[0]); }}>
        {doc ? `${doc.name} · ${doc.pages} page${doc.pages === 1 ? '' : 's'} · ${P.bytes(doc.size)}` : 'Choose or drop a Word file'}
        <input id="w2p-file" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e => { open(e.target.files?.[0]); e.target.value = ''; }} />
        <small>{doc ? 'Choose another file to start again.' : 'A .docx file, up to 50 MB.'}</small>
      </label>

      {doc && (
        <div className="chips pdf-go">
          <button type="button" className="chip ft-main" disabled={!!busy} onClick={print}>Save as PDF</button>
          <button type="button" className="chip" disabled={!!busy} onClick={direct}>Download PDF directly</button>
        </div>
      )}
      {doc && <p className="ft-muted p2i-hint">Save as PDF opens your browser’s print window: choose “Save as PDF” as the printer. The text stays sharp and selectable. Download directly needs no window, but saves each page as a picture.</p>}

      <div className="result" role="status" aria-live="polite">
        {busy ? <p className="hint">{busy}</p> : error ? <p className="hint ft-error">{error}</p> : out ? (
          <>
            <dl>
              <div><dt>PDF file</dt><dd>{out.name}</dd></div>
              <div><dt>Pages</dt><dd>{out.pages}</dd></div>
              <div><dt>Size</dt><dd>{P.bytes(out.size)}</dd></div>
            </dl>
            <a className="chip ft-main pdf-dl" href={out.url} download={out.name}>Download PDF</a>
          </>
        ) : (
          <p className="hint">{doc ? 'Check the preview below, then choose how to save it.' : 'Open a .docx file to see a preview here.'}</p>
        )}
      </div>

      <div ref={box} className="w2p-preview" hidden={!doc} aria-label="Preview">
        <div ref={styles} hidden />
        <div ref={body} className="w2p-pages" style={{ zoom }} />
      </div>
    </div>
  );
}
