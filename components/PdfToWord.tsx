'use client';
import { useEffect, useRef, useState } from 'react';
import * as P from '@/lib/pdf';
import { usePdf } from './usePdf';

type Mode = 'edit' | 'picture';
type Out = { url: string; name: string; size: number; paragraphs: number; words: number };

export function PdfToWord() {
  const pdf = usePdf(100 * P.MB, false);
  const { file } = pdf;
  const [mode, setMode] = useState<Mode>('edit');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [scanned, setScanned] = useState(false);
  const [out, setOut] = useState<Out | null>(null);
  const run = useRef(0);

  useEffect(() => { run.current++; setOut(null); setNote(''); setScanned(false); setBusy(''); }, [file, mode]);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  const convert = async () => {
    const doc = pdf.doc.current;
    if (!doc || !file) return;
    const id = ++run.current;
    setNote(''); setScanned(false); setOut(null);
    const total = doc.numPages;
    const progress = (verb: string) => (n: number) => { if (id === run.current) setBusy(`${verb} page ${n} of ${total}…`); };
    try {
      const W = await import('@/lib/word');
      const title = P.stem(file.name);
      let built;
      if (mode === 'edit') {
        const pages = await W.textPages(doc, progress('Reading'));
        if (id !== run.current) return;
        setBusy('Writing the Word file…');
        built = await W.editableDocx(pages, title);
        if (built.scanned) { if (id === run.current) { setScanned(true); setBusy(''); } return; }
      } else {
        built = await W.pictureDocx(doc, title, 150, progress('Drawing'));
      }
      if (id !== run.current) return;
      setOut({ url: URL.createObjectURL(built.blob), name: `${title}.docx`, size: built.blob.size, paragraphs: built.paragraphs, words: built.words });
    } catch {
      if (id === run.current) setNote('The PDF could not be converted. Try Exact look, or a smaller file.');
    }
    if (id === run.current) setBusy('');
  };

  const total = file?.pages ?? 0;

  return (
    <div className="tool-box ft pdf">
      <label className="drop ft-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); pdf.load(e.dataTransfer.files[0]); }}>
        {file ? `${file.name} · ${total} page${total === 1 ? '' : 's'} · ${P.bytes(file.size)}` : 'Choose or drop a PDF'}
        <input id="p2w-file" type="file" accept="application/pdf,.pdf" onChange={e => { pdf.load(e.target.files?.[0]); e.target.value = ''; }} />
        <small>{file ? 'Choose another file to start again.' : 'One PDF, up to 100 MB.'}</small>
      </label>

      {file && (
        <>
          <div className="ft-seg" role="group" aria-label="Conversion type">
            <button type="button" aria-pressed={mode === 'edit'} onClick={() => setMode('edit')}>Editable text</button>
            <button type="button" aria-pressed={mode === 'picture'} onClick={() => setMode('picture')}>Exact look</button>
          </div>
          <p className="ft-muted p2i-hint">
            {mode === 'edit'
              ? 'Rebuilds paragraphs, headings, bold and italic so you can edit the words. Best for letters, reports and contracts. Tables, columns and images come out as plain text.'
              : 'Puts each page into Word as a picture, so it looks exactly like the PDF. The text cannot be edited. Best for forms, designs and scans.'}
          </p>
          <div className="chips pdf-go">
            <button type="button" className="chip ft-main" disabled={!!busy} onClick={convert}>Convert to Word</button>
          </div>
        </>
      )}

      <div className="result" role="status" aria-live="polite">
        {pdf.loading ? <p className="hint">Opening the PDF…</p> : pdf.error ? <p className="hint ft-error">{pdf.error}</p>
          : busy ? <p className="hint">{busy}</p> : note ? <p className="hint ft-error">{note}</p> : scanned ? (
            <div className="ft-warn">
              <p className="p2w-p">This PDF has no text to read. It is probably a scan or a picture of a page.</p>
              <button type="button" className="chip ft-main" onClick={() => setMode('picture')}>Use Exact look instead</button>
            </div>
          ) : out ? (
            <>
              <dl>
                <div><dt>Word file</dt><dd>{out.name}</dd></div>
                {mode === 'edit' && <div><dt>Found</dt><dd>{out.paragraphs} paragraphs · {out.words.toLocaleString('en-IN')} words</dd></div>}
                <div><dt>Size</dt><dd>{P.bytes(out.size)}</dd></div>
              </dl>
              <a className="chip ft-main pdf-dl" href={out.url} download={out.name}>Download Word file</a>
            </>
          ) : (
            <p className="hint">{file ? 'Choose a type above, then press Convert.' : 'Open a PDF. Your Word file will appear here.'}</p>
          )}
      </div>
    </div>
  );
}
