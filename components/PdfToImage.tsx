'use client';
import { useEffect, useRef, useState } from 'react';
import * as P from '@/lib/pdf';
import { zip } from '@/lib/zip';
import { usePdf } from './usePdf';

type Kind = 'png' | 'jpg';
const DPIS = [72, 150, 300] as const;
type Page = { page: number; name: string; url: string; blob: Blob; w: number; h: number };

export function PdfToImage() {
  const pdf = usePdf(100 * P.MB, false);
  const { file } = pdf;
  const [kind, setKind] = useState<Kind>('png');
  const [dpi, setDpi] = useState<number>(150);
  const [quality, setQuality] = useState(85);
  const [text, setText] = useState('');
  const [done, setDone] = useState<Page[]>([]);
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const [note, setNote] = useState('');
  const run = useRef(0);
  const made = useRef<Page[]>([]);

  const forget = () => { made.current.forEach(p => URL.revokeObjectURL(p.url)); made.current = []; setDone([]); };
  useEffect(() => { run.current++; forget(); setProgress(null); setText(''); setNote(''); }, [file]);
  useEffect(() => () => { run.current++; made.current.forEach(p => URL.revokeObjectURL(p.url)); }, []);

  const total = file?.pages ?? 0;
  const parsed = file ? P.parseRanges(text, total) : null;
  const error = parsed && 'error' in parsed ? parsed.error : '';
  const pages = parsed && 'ranges' in parsed ? P.pagesOf(parsed.ranges) : [];

  const convert = async () => {
    const doc = pdf.doc.current;
    if (!doc || !file || !pages.length) return;
    const id = ++run.current;
    forget();
    setNote('');
    const width = String(total).length;
    const mime = kind === 'png' ? 'image/png' : 'image/jpeg';
    const canvas = document.createElement('canvas');
    try {
      for (const [i, p] of pages.entries()) {
        setProgress([i + 1, pages.length]);
        await P.render(doc, p, dpi / 72, canvas);
        const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, mime, quality / 100));
        if (id !== run.current) return;
        if (!blob) throw new Error('empty');
        const page = { page: p, name: `${P.stem(file.name)}-page-${String(p).padStart(width, '0')}.${kind}`, url: URL.createObjectURL(blob), blob, w: canvas.width, h: canvas.height };
        made.current.push(page);
        setDone([...made.current]);
      }
    } catch {
      if (id === run.current) setNote('A page could not be drawn. Try a lower resolution, or fewer pages at a time.');
    } finally {
      canvas.width = canvas.height = 0;
      if (id === run.current) setProgress(null);
    }
  };

  const cancel = () => { run.current++; setProgress(null); setNote(`Stopped after ${made.current.length} page${made.current.length === 1 ? '' : 's'}.`); };
  const all = async () => P.download(await zip(made.current), `${P.stem(file!.name)}-${kind}.zip`);
  const reset = (f: () => void) => { f(); if (done.length && !progress) { run.current++; forget(); } };

  return (
    <div className="tool-box ft pdf">
      <label className="drop ft-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); pdf.load(e.dataTransfer.files[0]); }}>
        {file ? `${file.name} · ${total} page${total === 1 ? '' : 's'} · ${P.bytes(file.size)}` : 'Choose or drop a PDF'}
        <input id="p2i-file" type="file" accept="application/pdf,.pdf" onChange={e => { pdf.load(e.target.files?.[0]); e.target.value = ''; }} />
        <small>{file ? 'Choose another file to start again.' : 'One PDF, up to 100 MB.'}</small>
      </label>

      {file && (
        <>
          <div className="p2i-opts">
            <div className="p2i-opt"><span>Format</span>
              <div className="ft-seg" role="group" aria-label="Image format">
                {(['png', 'jpg'] as const).map(k => <button key={k} type="button" aria-pressed={kind === k} onClick={() => reset(() => setKind(k))}>{k.toUpperCase()}</button>)}
              </div>
            </div>
            <div className="p2i-opt"><span>Resolution</span>
              <div className="ft-seg" role="group" aria-label="Resolution">
                {DPIS.map(d => <button key={d} type="button" aria-pressed={dpi === d} onClick={() => reset(() => setDpi(d))}>{d} DPI</button>)}
              </div>
            </div>
            {kind === 'jpg' && (
              <label className="p2i-opt"><span>JPG quality: {quality}%</span>
                <input id="p2i-quality" type="range" min={50} max={100} step={5} value={quality} onChange={e => reset(() => setQuality(Number(e.target.value)))} />
              </label>
            )}
            <label className="p2i-opt p2i-pages"><span>Pages</span>
              <input id="p2i-pages" type="text" value={text} placeholder={`All (1-${total})`} aria-invalid={!!error} spellCheck={false} autoComplete="off"
                onChange={e => reset(() => setText(e.target.value))} />
              {error && <small className="ft-error">{error}</small>}
            </label>
          </div>
          <p className="ft-muted p2i-hint">{dpi === 72 ? '72 DPI: small files for screens and chat.' : dpi === 150 ? '150 DPI: sharp on screen and fine for most uses.' : '300 DPI: print quality, with large files. Convert fewer pages at a time on a phone.'}</p>
          <div className="chips pdf-go">
            {progress ? <button type="button" className="chip" onClick={cancel}>Cancel</button>
              : <button type="button" className="chip ft-main" disabled={!pages.length || !!error} onClick={convert}>Convert {pages.length} page{pages.length === 1 ? '' : 's'} to {kind.toUpperCase()}</button>}
            {done.length > 1 && !progress && <button type="button" className="chip" onClick={all}>Download all (ZIP)</button>}
          </div>
        </>
      )}

      <div className="result" role="status" aria-live="polite">
        {pdf.loading ? <p className="hint">Opening the PDF…</p> : pdf.error ? <p className="hint ft-error">{pdf.error}</p> : (
          <>
            {progress && (
              <div className="p2i-progress">
                <span>Drawing page {progress[0]} of {progress[1]}…</span>
                <progress max={progress[1]} value={progress[0] - 1} />
              </div>
            )}
            {note && <p className="hint">{note}</p>}
            {!done.length && !progress && !note && <p className="hint">{file ? 'Choose the options above, then press Convert.' : 'Open a PDF. Your images will appear here.'}</p>}
            {done.length > 0 && (
              <ul className="p2i-grid" aria-label="Images">
                {done.map(p => (
                  <li key={p.url}>
                    <a href={p.url} download={p.name} aria-label={`Download page ${p.page}`}><img src={p.url} alt={`Page ${p.page}`} /></a>
                    <b>Page {p.page}</b>
                    <small>{p.w} × {p.h} · {P.bytes(p.blob.size)}</small>
                    <a className="chip" href={p.url} download={p.name}>Download</a>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
