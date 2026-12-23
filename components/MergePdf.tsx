'use client';
import { useEffect, useRef, useState } from 'react';
import * as P from '@/lib/pdf';

const MAX_FILES = 50;
const MAX_TOTAL = 200 * P.MB;

type Item = { id: number; name: string; size: number; data: Uint8Array; pages: number; thumb: string; range: string };
type Out = { url: string; name: string; size: number; pages: number };

export function MergePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [out, setOut] = useState<Out | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const next = useRef(1);
  const list = useRef<Item[]>([]);
  list.current = items;

  const forget = (o: Out | null) => { if (o) URL.revokeObjectURL(o.url); };
  useEffect(() => () => { list.current.forEach(i => i.thumb && URL.revokeObjectURL(i.thumb)); }, []);
  useEffect(() => () => forget(out), [out]);

  const add = async (files: FileList | File[] | null) => {
    const picked = [...(files ?? [])];
    if (!picked.length) return;
    setOut(null);
    const problems: string[] = [];
    let total = list.current.reduce((s, i) => s + i.size, 0);
    for (const [n, file] of picked.entries()) {
      if (!P.isPdf(file)) { problems.push(`${file.name} is not a PDF.`); continue; }
      if (list.current.length >= MAX_FILES) { problems.push(`The list holds ${MAX_FILES} files.`); break; }
      if (total + file.size > MAX_TOTAL) { problems.push(`${file.name} would take the total over 200 MB.`); continue; }
      setBusy(`Reading ${n + 1} of ${picked.length}: ${file.name}`);
      const data = new Uint8Array(await file.arrayBuffer());
      try {
        const doc = await P.open(data, file.name);
        const thumb = await P.thumb(doc, 1, 72).catch(() => '');
        const item = { id: next.current++, name: file.name, size: file.size, data, pages: doc.numPages, thumb, range: '' };
        P.close(doc);
        total += file.size;
        setItems(old => [...old, item]);
        list.current = [...list.current, item];
      } catch (e) { problems.push(e instanceof P.PdfError ? e.message : `${file.name} could not be read.`); }
    }
    setBusy('');
    setNote(problems.join(' '));
  };

  const update = (id: number, change: Partial<Item>) => { setOut(null); setItems(old => old.map(i => (i.id === id ? { ...i, ...change } : i))); };
  const remove = (id: number) => { setOut(null); setItems(old => { const gone = old.find(i => i.id === id); if (gone?.thumb) URL.revokeObjectURL(gone.thumb); return old.filter(i => i.id !== id); }); };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setOut(null);
    setItems(old => { const n = [...old]; const [x] = n.splice(from, 1); n.splice(to, 0, x); return n; });
  };
  const clear = () => { items.forEach(i => i.thumb && URL.revokeObjectURL(i.thumb)); setItems([]); setOut(null); setNote(''); };

  const checks = items.map(i => P.parseRanges(i.range, i.pages));
  const firstBad = checks.findIndex(c => 'error' in c);
  const chosen = checks.reduce((s, c) => s + ('ranges' in c ? P.pagesOf(c.ranges).length : 0), 0);
  const ready = items.length >= 2 || (items.length === 1 && items[0].range.trim() !== '');

  const run = async () => {
    if (firstBad >= 0 || !ready) return;
    setBusy('Merging…');
    setNote('');
    try {
      const parts = items.map((i, n) => ({ name: i.name, data: i.data, pages: P.pagesOf((checks[n] as { ranges: [number, number][] }).ranges) }));
      const name = `${P.stem(items[0].name)}-merged.pdf`;
      const bytes = await P.merge(parts, P.stem(name));
      const blob = P.pdfBlob(bytes);
      setOut({ url: URL.createObjectURL(blob), name, size: blob.size, pages: chosen });
    } catch (e) { setNote(e instanceof P.PdfError ? e.message : 'The PDFs could not be merged.'); }
    setBusy('');
  };

  return (
    <div className="tool-box ft pdf">
      <label className="drop ft-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (drag === null) add(e.dataTransfer.files); }}>
        Choose or drop PDF files
        <input id="merge-files" type="file" accept="application/pdf,.pdf" multiple onChange={e => { add(e.target.files); e.target.value = ''; }} />
        <small>Up to {MAX_FILES} files and 200 MB in total. Add more in another go; drag to change the order.</small>
      </label>

      {items.length > 0 && (
        <ol className="pdf-list" aria-label="Files in merge order">
          {items.map((it, i) => {
            const bad = checks[i] && 'error' in checks[i] ? (checks[i] as { error: string }).error : '';
            return (
              <li key={it.id} draggable className={drag === i ? 'dragging' : undefined}
                onDragStart={e => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={e => { e.preventDefault(); if (drag !== null && drag !== i) { move(drag, i); setDrag(i); } }}
                onDragEnd={() => setDrag(null)} onDrop={e => { e.preventDefault(); setDrag(null); }}>
                <span className="pdf-grip" aria-hidden="true">⋮⋮</span>
                <span className="pdf-n">{i + 1}</span>
                {it.thumb ? <img src={it.thumb} alt="" className="pdf-thumb" /> : <span className="pdf-thumb" />}
                <div className="pdf-info">
                  <b title={it.name}>{it.name}</b>
                  <small>{it.pages} page{it.pages === 1 ? '' : 's'} · {P.bytes(it.size)}</small>
                  <label className="pdf-range">
                    <span>Pages</span>
                    <input type="text" value={it.range} placeholder={`All (1-${it.pages})`} aria-invalid={!!bad} aria-label={`Pages to use from ${it.name}`}
                      onChange={e => update(it.id, { range: e.target.value })} />
                  </label>
                  {bad && <small className="ft-error">{bad}</small>}
                </div>
                <div className="pdf-btns">
                  <button type="button" className="chip" aria-label={`Move ${it.name} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
                  <button type="button" className="chip" aria-label={`Move ${it.name} down`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>↓</button>
                  <button type="button" className="chip" aria-label={`Remove ${it.name}`} onClick={() => remove(it.id)}>✕</button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {items.length > 0 && (
        <div className="chips pdf-go">
          <button type="button" className="chip ft-main" disabled={!ready || firstBad >= 0 || !!busy} onClick={run}>
            Merge {items.length} file{items.length === 1 ? '' : 's'} · {chosen} page{chosen === 1 ? '' : 's'}
          </button>
          <button type="button" className="chip" onClick={clear}>Clear list</button>
        </div>
      )}

      <div className="result" role="status" aria-live="polite">
        {busy ? <p className="hint">{busy}</p> : note ? <p className="hint ft-error">{note}</p> : out ? (
          <>
            <dl>
              <div><dt>Merged file</dt><dd>{out.name}</dd></div>
              <div><dt>Pages</dt><dd>{out.pages}</dd></div>
              <div><dt>Size</dt><dd>{P.bytes(out.size)}</dd></div>
            </dl>
            <a className="chip ft-main pdf-dl" href={out.url} download={out.name}>Download merged PDF</a>
          </>
        ) : (
          <p className="hint">{items.length === 1 ? 'Add another PDF, or choose pages to keep from this one.' : items.length ? 'Press Merge to join them. Your merged file will appear here.' : 'Add two or more PDFs. Your merged file will appear here.'}</p>
        )}
      </div>
    </div>
  );
}
