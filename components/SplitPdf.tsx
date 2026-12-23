'use client';
import { useEffect, useState } from 'react';
import * as P from '@/lib/pdf';
import { zip } from '@/lib/zip';
import { usePdf } from './usePdf';

type Mode = 'pick' | 'ranges' | 'each' | 'every';
const MODES: [Mode, string][] = [['pick', 'Extract pages'], ['ranges', 'Split by ranges'], ['each', 'Every page'], ['every', 'Every N pages']];
type Out = { url: string; name: string; size: number; files: number; pages: number };

const label = (g: number[]) => (g.length === 1 ? `page-${g[0]}` : `pages-${P.rangesText(g).replace(/, /g, '_')}`);

export function SplitPdf() {
  const pdf = usePdf();
  const { file, thumbs } = pdf;
  const [mode, setMode] = useState<Mode>('pick');
  const [text, setText] = useState('');
  const [n, setN] = useState('2');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [out, setOut] = useState<Out | null>(null);

  useEffect(() => { setText(''); setOut(null); setNote(''); }, [file]);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  const total = file?.pages ?? 0;
  const parsed = file && (mode === 'pick' || mode === 'ranges') ? (text.trim() ? P.parseRanges(text, total) : null) : null;
  const error = parsed && 'error' in parsed ? parsed.error : '';
  const every = Math.floor(Number(n));
  const everyBad = mode === 'every' && (!Number.isFinite(every) || every < 1 || every >= Math.max(2, total));

  // Har nayi file ke pages ke group
  const groups: number[][] = !file ? [] : mode === 'pick' ? (parsed && 'ranges' in parsed ? [P.pagesOf(parsed.ranges)] : [])
    : mode === 'ranges' ? (parsed && 'ranges' in parsed ? parsed.ranges.map(r => P.pagesOf([r])) : [])
    : mode === 'each' ? Array.from({ length: total }, (_, i) => [i + 1])
    : everyBad ? [] : P.chunks(total, every).map(r => P.pagesOf([r]));
  const selected = new Set(mode === 'pick' ? groups[0] ?? [] : []);
  const groupOf = new Map<number, number>();
  groups.forEach((g, i) => g.forEach(p => { if (!groupOf.has(p)) groupOf.set(p, i + 1); }));

  const toggle = (p: number) => {
    if (mode !== 'pick') return;
    setText(prev => {
      const r = prev.trim() ? P.parseRanges(prev, total) : null;
      const s = new Set(r && 'ranges' in r ? P.pagesOf(r.ranges) : []);
      if (s.has(p)) s.delete(p); else s.add(p);
      return P.rangesText(s);
    });
    setOut(null);
  };
  const quick = (pick: (p: number) => boolean) => { setText(P.rangesText(Array.from({ length: total }, (_, i) => i + 1).filter(pick))); setOut(null); };

  const run = async () => {
    if (!file || !groups.length) return;
    setBusy('Splitting…');
    setNote('');
    try {
      const pdfs = await P.split(file.data, file.name, groups);
      const s = P.stem(file.name);
      let blob: Blob, name: string;
      if (pdfs.length === 1) { blob = P.pdfBlob(pdfs[0]); name = `${s}-${label(groups[0])}.pdf`; }
      else {
        const width = String(pdfs.length).length;
        blob = await zip(pdfs.map((b, i) => ({ name: `${s}-part-${String(i + 1).padStart(width, '0')}-${label(groups[i])}.pdf`, blob: P.pdfBlob(b) })));
        name = `${s}-split.zip`;
      }
      setOut({ url: URL.createObjectURL(blob), name, size: blob.size, files: pdfs.length, pages: groups.reduce((a, g) => a + g.length, 0) });
    } catch (e) { setNote(e instanceof P.PdfError ? e.message : 'The PDF could not be split.'); }
    setBusy('');
  };

  const count = groups.length;
  const action = mode === 'pick' ? `Extract ${groups[0]?.length ?? 0} page${groups[0]?.length === 1 ? '' : 's'}` : `Split into ${count} file${count === 1 ? '' : 's'}`;

  return (
    <div className="tool-box ft pdf">
      <label className="drop ft-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); pdf.load(e.dataTransfer.files[0]); }}>
        {file ? `${file.name} · ${total} page${total === 1 ? '' : 's'} · ${P.bytes(file.size)}` : 'Choose or drop a PDF'}
        <input id="split-file" type="file" accept="application/pdf,.pdf" onChange={e => { pdf.load(e.target.files?.[0]); e.target.value = ''; }} />
        <small>{file ? 'Choose another file to start again.' : 'One PDF, up to 100 MB.'}</small>
      </label>

      {file && (
        <>
          <div className="ft-seg" role="group" aria-label="How to split">
            {MODES.map(([v, l]) => <button key={v} type="button" aria-pressed={mode === v} onClick={() => { setMode(v); setOut(null); }}>{l}</button>)}
          </div>

          {(mode === 'pick' || mode === 'ranges') && (
            <div className="pdf-opts">
              <label className="ft-wide">
                <span>{mode === 'pick' ? 'Pages to keep, in one new PDF' : 'Ranges, one new PDF each'}</span>
                <input id="split-ranges" type="text" value={text} aria-invalid={!!error} spellCheck={false} autoComplete="off"
                  placeholder={mode === 'pick' ? 'e.g. 1-3, 5, 8- (or click pages below)' : 'e.g. 1-3, 4-6, 7-'} onChange={e => { setText(e.target.value); setOut(null); }} />
              </label>
              {mode === 'pick' && (
                <div className="chips pdf-quick">
                  <button type="button" className="chip" onClick={() => quick(() => true)}>All</button>
                  <button type="button" className="chip" onClick={() => quick(p => p % 2 === 1)}>Odd</button>
                  <button type="button" className="chip" onClick={() => quick(p => p % 2 === 0)}>Even</button>
                  <button type="button" className="chip" onClick={() => { setText(''); setOut(null); }}>None</button>
                </div>
              )}
              {error && <p className="hint ft-error">{error}</p>}
            </div>
          )}
          {mode === 'every' && (
            <label className="ft-wide pdf-n-input">
              <span>Pages in each new PDF</span>
              <input id="split-every" type="number" min={1} max={Math.max(1, total - 1)} value={n} aria-invalid={everyBad} onChange={e => { setN(e.target.value); setOut(null); }} />
              {everyBad && <small className="ft-error">Choose 1 to {Math.max(1, total - 1)}.</small>}
            </label>
          )}

          <ul className="pdf-pages" aria-label="Pages">
            {Array.from({ length: total }, (_, i) => i + 1).map(p => {
              const on = mode === 'pick' ? selected.has(p) : groupOf.has(p);
              return (
                <li key={p}>
                  <button type="button" aria-pressed={mode === 'pick' ? on : undefined} disabled={mode !== 'pick'} className={on ? 'on' : undefined}
                    aria-label={`Page ${p}`} onClick={() => toggle(p)}>
                    {thumbs[p - 1] ? <img src={thumbs[p - 1]} alt="" /> : <span className="pdf-blank" />}
                    <span className="pdf-pno">{p}</span>
                    {mode !== 'pick' && groupOf.has(p) && <span className="pdf-group">File {groupOf.get(p)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="chips pdf-go">
            <button type="button" className="chip ft-main" disabled={!groups.length || !groups[0]?.length || !!busy} onClick={run}>{action}</button>
          </div>
        </>
      )}

      <div className="result" role="status" aria-live="polite">
        {pdf.loading ? <p className="hint">Opening the PDF…</p> : pdf.error ? <p className="hint ft-error">{pdf.error}</p>
          : busy ? <p className="hint">{busy}</p> : note ? <p className="hint ft-error">{note}</p> : out ? (
            <>
              <dl>
                <div><dt>{out.files === 1 ? 'New PDF' : 'ZIP file'}</dt><dd>{out.name}</dd></div>
                {out.files > 1 && <div><dt>PDFs inside</dt><dd>{out.files}</dd></div>}
                <div><dt>Pages</dt><dd>{out.pages}</dd></div>
                <div><dt>Size</dt><dd>{P.bytes(out.size)}</dd></div>
              </dl>
              <a className="chip ft-main pdf-dl" href={out.url} download={out.name}>{out.files === 1 ? 'Download PDF' : `Download ZIP (${out.files} PDFs)`}</a>
            </>
          ) : (
            <p className="hint">{!file ? 'Open a PDF to see its pages here.' : mode === 'pick' ? 'Click pages or type them above, then press Extract.' : 'Check the groups on the pages above, then press Split.'}</p>
          )}
      </div>
    </div>
  );
}
