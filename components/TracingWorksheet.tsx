'use client';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import { useEffect, useRef, useState } from 'react';
import { ANK, MATRAS, MATRA_NAMES, itemsFor, layout, pageCount, type Mode } from '@/lib/tracing';
import { canvasesToPdf, printCanvases } from '@/lib/printKit';

const DPI = 200, px = (mm: number) => (mm / 25.4) * DPI;
const FAMILY = '"Noto Sans Devanagari", sans-serif';
const MODES: [Mode, string][] = [['swar', 'Swar (अ आ इ…)'], ['vyanjan', 'Vyanjan (क ख ग…)'], ['barakhadi', 'Barakhadi / matras'], ['sanyukt', 'Conjuncts (क्ष त्र ज्ञ श्र)'], ['ank', 'Numbers (० १ २…)'], ['own', 'Own words or a name']];
const SIZES: [string, number][] = [['Large (for ages 3-5)', 38], ['Medium (for ages 5-7)', 28], ['Small (for ages 7+)', 21]];

export function TracingWorksheet() {
  const [mode, setMode] = useState<Mode>('swar');
  const [base, setBase] = useState('क');
  const [own, setOwn] = useState('राम\nसीता\nकमल');
  const [size, setSize] = useState(1);
  const [model, setModel] = useState(true);
  const [free, setFree] = useState(true);
  const [head, setHead] = useState(true);
  const [title, setTitle] = useState('');
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState<HTMLCanvasElement[]>([]);
  const [busy, setBusy] = useState(false);
  const show = useRef<HTMLCanvasElement>(null);

  const items = itemsFor(mode, base, own);
  const L = layout(SIZES[size][1], head);

  useEffect(() => {
    let dead = false;
    (async () => {
      setBusy(true);
      try { await document.fonts.load(`400 40px ${FAMILY}`, items.join('') || 'अ'); } catch { /* falls back to the system font */ }
      if (dead) return;
      const n = pageCount(items.length, L), out: HTMLCanvasElement[] = [];
      for (let p = 0; p < n; p++) {
        const c = document.createElement('canvas'); c.width = Math.round(px(L.paperW)); c.height = Math.round(px(L.paperH));
        const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        if (head) {
          g.fillStyle = '#111'; g.textBaseline = 'alphabetic';
          g.font = `700 ${px(6.5)}px ${FAMILY}`; g.fillText(title.trim() || 'Hindi writing practice', px(L.margin), px(L.margin + 8));
          g.font = `400 ${px(4)}px ${FAMILY}`; g.fillStyle = '#444';
          g.fillText('Name: ______________________    Date: ______________', px(L.margin), px(L.margin + 17));
        }
        const slice = items.slice(p * L.rows, (p + 1) * L.rows);
        slice.forEach((t, i) => drawRow(g, t, L.margin, L.margin + L.headerMm + i * L.rowMm, L, model, free));
        out.push(c);
      }
      setPages(out); setPage(pr => Math.min(pr, out.length - 1));
      setBusy(false);
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, base, own, size, model, free, head, title]);

  useEffect(() => {
    const c = pages[page], s = show.current; if (!c || !s) return;
    s.width = c.width; s.height = c.height; s.getContext('2d')!.drawImage(c, 0, 0);
  }, [pages, page]);

  const stem = 'hindi-tracing-worksheet';
  return (
    <div className="tool-box">
      <div className="fields sm">
        <label><span>What to practise</span><select value={mode} onChange={e => { setMode(e.target.value as Mode); setPage(0); }}>{MODES.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
        <label><span>Line size</span><select value={size} onChange={e => setSize(Number(e.target.value))}>{SIZES.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select></label>
        {mode === 'barakhadi' && <label><span>Letter for the barakhadi</span><input value={base} maxLength={2} onChange={e => setBase(e.target.value)} /></label>}
        <label><span>Title on the page (optional)</span><input value={title} maxLength={50} onChange={e => setTitle(e.target.value)} placeholder="Hindi writing practice" /></label>
      </div>
      {mode === 'own' && <label className="fields wide" style={{ marginTop: 10 }}><span>Words or names, one on each line (up to 200)</span><textarea rows={4} value={own} onChange={e => setOwn(e.target.value)} lang="hi" /></label>}
      {mode === 'barakhadi' && <p className="hint">Matras on the page: {MATRAS.map((m, i) => `${base[0] ?? 'क'}${m} (${MATRA_NAMES[i]})`).join(', ')}.</p>}
      <div className="row">
        <label className="chip"><input type="checkbox" checked={model} onChange={e => setModel(e.target.checked)} /> Solid model letter first</label>
        <label className="chip"><input type="checkbox" checked={free} onChange={e => setFree(e.target.checked)} /> Space at the end for free writing</label>
        <label className="chip"><input type="checkbox" checked={head} onChange={e => setHead(e.target.checked)} /> Name and date line</label>
      </div>
      {items.length === 0 ? <p className="hint err" role="alert">Type at least one word or name.</p> : (
        <>
          <canvas ref={show} className="pv plain" style={{ width: 'min(460px,100%)' }} role="img" aria-label={`Preview of page ${page + 1}`} />
          <div data-result className="row" style={{ alignItems: 'center' }}>
            <button type="button" className="chip" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous page</button>
            <span>Page {page + 1} of {pages.length || 1}{busy ? ' (drawing…)' : ''}</span>
            <button type="button" className="chip" disabled={page >= pages.length - 1} onClick={() => setPage(page + 1)}>Next page</button>
          </div>
          <div className="row">
            <button type="button" className="tap" disabled={!pages.length} onClick={() => canvasesToPdf(pages, 210, 297, `${stem}.pdf`)}>Download PDF (A4)</button>
            <button type="button" className="btn2" disabled={!pages.length} onClick={() => printCanvases(pages, 210, 297, 'Hindi tracing worksheet')}>Print</button>
          </div>
          <p className="hint">Print at 100% (Actual size) on A4. The letters are drawn with the Noto Sans Devanagari font.</p>
        </>
      )}
    </div>
  );
}

function drawRow(g: CanvasRenderingContext2D, t: string, x0: number, y0: number, L: ReturnType<typeof layout>, model: boolean, free: boolean) {
  const rowH = px(L.rowMm), left = px(x0), width = px(L.paperW - 2 * L.margin);
  const base = px(y0) + rowH * 0.74;
  // guide lines: a top line and a base line
  g.strokeStyle = '#c9ccd3'; g.lineWidth = 1.5; g.setLineDash([]);
  g.beginPath(); g.moveTo(left, px(y0) + rowH * 0.12); g.lineTo(left + width, px(y0) + rowH * 0.12); g.moveTo(left, base); g.lineTo(left + width, base); g.stroke();
  let fs = rowH * 0.58;
  g.font = `400 ${fs}px ${FAMILY}`;
  const w1 = g.measureText(t).width;
  if (w1 > width * 0.9) { fs *= (width * 0.9) / w1; g.font = `400 ${fs}px ${FAMILY}`; }
  const w = g.measureText(t).width, gap = fs * 0.55;
  g.textBaseline = 'alphabetic';
  let x = left + fs * 0.1;
  const limit = left + width * (free ? 0.78 : 1);
  if (model) { g.fillStyle = '#111'; g.fillText(t, x, base - fs * 0.12); x += w + gap; }
  g.strokeStyle = '#7b8190'; g.lineWidth = Math.max(2, fs * 0.035); g.lineCap = 'round'; g.setLineDash([fs * 0.012, fs * 0.05]);
  while (x + w <= limit) { g.strokeText(t, x, base - fs * 0.12); x += w + gap; }
  g.setLineDash([]);
}
