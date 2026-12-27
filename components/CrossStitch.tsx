'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, makeCanvas, stemOf, toBlob } from '@/lib/imageTools';
import { MAX_COLOURS, SYMBOLS, makePattern, thread, type Pattern } from '@/lib/crossstitch';
import { inNumber } from '@/lib/tools/calc';

const PAGE_W = 55, PAGE_H = 75; // cells per printed page
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); };

function drawChart(p: Pattern, x0: number, y0: number, cw: number, ch: number, cell: number, withNumbers: boolean): HTMLCanvasElement {
  const m = withNumbers ? 28 : 0;
  const c = makeCanvas(cw * cell + m + 2, ch * cell + m + 2), g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.font = `700 ${Math.round(cell * 0.7)}px system-ui, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const v = p.grid[(y0 + y) * p.w + x0 + x];
    if (v < 0) continue;
    g.fillStyle = p.palette[v]; g.fillRect(m + x * cell, m + y * cell, cell, cell);
    g.fillStyle = lum(p.palette[v]) > 140 ? '#000' : '#fff';
    g.fillText(SYMBOLS[v], m + x * cell + cell / 2, m + y * cell + cell / 2 + 1);
  }
  for (let x = 0; x <= cw; x++) { const major = (x0 + x) % 10 === 0; g.strokeStyle = major ? '#000' : '#9ca3af'; g.lineWidth = major ? 1.5 : 0.5; g.beginPath(); g.moveTo(m + x * cell, m); g.lineTo(m + x * cell, m + ch * cell); g.stroke(); }
  for (let y = 0; y <= ch; y++) { const major = (y0 + y) % 10 === 0; g.strokeStyle = major ? '#000' : '#9ca3af'; g.lineWidth = major ? 1.5 : 0.5; g.beginPath(); g.moveTo(m, m + y * cell); g.lineTo(m + cw * cell, m + y * cell); g.stroke(); }
  if (withNumbers) {
    g.fillStyle = '#000'; g.font = `600 ${Math.max(9, Math.round(cell * 0.6))}px system-ui, Arial`;
    for (let x = 0; x < cw; x++) if ((x0 + x + 1) % 10 === 0) g.fillText(String(x0 + x + 1), m + x * cell + cell / 2, m / 2);
    for (let y = 0; y < ch; y++) if ((y0 + y + 1) % 10 === 0) g.fillText(String(y0 + y + 1), m / 2, m + y * cell + cell / 2);
  }
  return c;
}

export function CrossStitch() {
  const slot = useImage();
  const [w, setW] = useState(80);
  const [colours, setColours] = useState(12);
  const [count, setCount] = useState(14);
  const [strands, setStrands] = useState(2);
  const [light, setLight] = useState(false);
  const [view, setView] = useState<'colour' | 'chart'>('chart');
  const [note, setNote] = useState('');
  const cv = useRef<HTMLCanvasElement>(null);

  const pattern = useMemo<Pattern | null>(() => {
    if (!slot.img) return null;
    const im = slot.img, h = Math.max(1, Math.round((w * im.height) / im.width));
    // reduce in steps so every cell is a fair average of the area it covers
    let c = makeCanvas(im.width, im.height); c.getContext('2d')!.drawImage(im.bitmap, 0, 0);
    while (c.width / 2 > w * 2 && c.height / 2 > h * 2) { const n = makeCanvas(c.width / 2, c.height / 2); const g = n.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n.width, n.height); c = n; }
    const s = makeCanvas(w, h), g = s.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h);
    return makePattern(g.getImageData(0, 0, w, h).data, w, h, colours, light);
  }, [slot.img, w, colours, light]);

  useEffect(() => {
    if (!pattern || !cv.current) return;
    const cell = Math.max(4, Math.min(16, Math.floor(900 / pattern.w)));
    if (view === 'chart') { const c = drawChart(pattern, 0, 0, pattern.w, pattern.h, Math.max(cell, 10), true); cv.current.width = c.width; cv.current.height = c.height; cv.current.getContext('2d')!.drawImage(c, 0, 0); }
    else {
      const el = cv.current, g = el.getContext('2d')!; el.width = pattern.w * cell; el.height = pattern.h * cell; g.fillStyle = '#fff'; g.fillRect(0, 0, el.width, el.height);
      for (let y = 0; y < pattern.h; y++) for (let x = 0; x < pattern.w; x++) { const v = pattern.grid[y * pattern.w + x]; if (v >= 0) { g.fillStyle = pattern.palette[v]; g.fillRect(x * cell, y * cell, cell, cell); } }
    }
  }, [pattern, view]);

  const info = pattern && {
    inW: pattern.w / count, inH: pattern.h / count,
    total: pattern.counts.reduce((a, b) => a + b, 0),
    th: pattern.counts.map(n => thread(n, count, strands)),
  };

  const pages = (p: Pattern) => {
    const out: HTMLCanvasElement[] = [];
    // key page
    const key = makeCanvas(900, 120 + p.palette.length * 36), g = key.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, key.width, key.height); g.fillStyle = '#000'; g.font = '700 26px system-ui, Arial'; g.fillText(`Cross-stitch pattern ${p.w} × ${p.h} stitches`, 24, 40);
    g.font = '16px system-ui, Arial'; g.fillText(`Fabric ${count} count, ${strands} strands: ${(p.w / count).toFixed(1)} × ${(p.h / count).toFixed(1)} in (${((p.w / count) * 2.54).toFixed(1)} × ${((p.h / count) * 2.54).toFixed(1)} cm). Thread amounts are estimates.`, 24, 70);
    p.palette.forEach((hx, i) => { const y = 100 + i * 36; g.fillStyle = hx; g.fillRect(24, y, 30, 28); g.fillStyle = lum(hx) > 140 ? '#000' : '#fff'; g.font = '700 18px system-ui'; g.textAlign = 'center'; g.fillText(SYMBOLS[i], 39, y + 15); g.textAlign = 'left'; g.fillStyle = '#000'; g.font = '16px system-ui'; const t = thread(p.counts[i], count, strands); g.fillText(`${hx.toUpperCase()}   ${p.counts[i]} stitches   about ${t.skeins} skein${t.skeins > 1 ? 's' : ''}`, 70, y + 20); });
    out.push(key);
    for (let y = 0; y < p.h; y += PAGE_H) for (let x = 0; x < p.w; x += PAGE_W) out.push(drawChart(p, x, y, Math.min(PAGE_W, p.w - x), Math.min(PAGE_H, p.h - y), 16, true));
    return out;
  };

  const savePdf = async () => {
    if (!pattern) return;
    setNote('Making the PDF…');
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.create();
    for (const c of pages(pattern)) {
      const img = await doc.embedPng(new Uint8Array(await (await toBlob(c, 'image/png')).arrayBuffer()));
      const page = doc.addPage([595.28, 841.89]);
      const k = Math.min(535 / img.width, 780 / img.height);
      page.drawImage(img, { x: 30, y: 841.89 - 30 - img.height * k, width: img.width * k, height: img.height * k });
    }
    download(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), `${stemOf(slot.img!.name)}-cross-stitch.pdf`);
    setNote(`Saved a PDF with ${pages(pattern).length} pages: a colour key, then the chart pages. Print at 100%.`);
  };
  const print = async () => {
    if (!pattern) return;
    const urls = await Promise.all(pages(pattern).map(async c => URL.createObjectURL(await toBlob(c, 'image/png'))));
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0';
    f.srcdoc = `<!doctype html><title>Cross-stitch pattern</title><style>@page{size:A4;margin:10mm}body{margin:0}img{display:block;max-width:190mm;max-height:275mm;margin:0 auto;page-break-after:always}</style>${urls.map(u => `<img src="${u}">`).join('')}`;
    f.onload = () => setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => { f.remove(); urls.forEach(URL.revokeObjectURL); }, 120000); }, 500);
    document.body.appendChild(f);
  };
  const savePng = async () => { if (pattern) { const c = drawChart(pattern, 0, 0, pattern.w, pattern.h, 16, true); download(await toBlob(c, 'image/png'), `${stemOf(slot.img!.name)}-chart.png`); } };

  return (
    <div className="tool-box">
      <PhotoDrop slot={slot} label="Choose or drop a photo" note="Simple pictures with clear shapes and strong colours turn out best." />
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Width in stitches ({w})</span><input type="range" min={20} max={200} value={w} onChange={e => setW(Number(e.target.value))} /></label>
        <label><span>Number of colours ({colours})</span><input type="range" min={2} max={MAX_COLOURS} value={colours} onChange={e => setColours(Number(e.target.value))} /></label>
        <label><span>Fabric (Aida count)</span><select value={count} onChange={e => setCount(Number(e.target.value))}>{[11, 14, 16, 18].map(c => <option key={c} value={c}>{c} count</option>)}</select></label>
        <label><span>Strands of thread</span><select value={strands} onChange={e => setStrands(Number(e.target.value))}>{[1, 2, 3].map(c => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="tick"><input type="checkbox" checked={light} onChange={e => setLight(e.target.checked)} /><span>Leave very light areas unstitched</span></label>
      </div>
      {pattern && info && <>
        <div className="chips" role="group" aria-label="View"><button type="button" className="chip" aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Symbol chart</button><button type="button" className="chip" aria-pressed={view === 'colour'} onClick={() => setView('colour')}>Colour preview</button></div>
        <div style={{ overflow: 'auto', maxHeight: 520, border: '1px solid var(--line)', borderRadius: 10, marginTop: 10 }}><canvas ref={cv} aria-label="Cross-stitch pattern" style={{ display: 'block', background: '#fff' }} /></div>
        <p className="hint">{pattern.w} × {pattern.h} stitches ({info.total.toLocaleString('en-IN')} in all). On {count} count fabric the stitched area is about {inNumber(info.inW, 1)} × {inNumber(info.inH, 1)} inches ({inNumber(info.inW * 2.54, 1)} × {inNumber(info.inH * 2.54, 1)} cm). Add a few inches of fabric on every side for the frame.</p>
        <div className="result"><dl>{pattern.palette.map((hx, i) => (
          <div key={hx + i}><dt><span style={{ display: 'inline-block', width: 22, height: 22, background: hx, border: '1px solid var(--line)', verticalAlign: 'middle', borderRadius: 4, marginRight: 8, textAlign: 'center', fontSize: 12, lineHeight: '22px', color: lum(hx) > 140 ? '#000' : '#fff', fontWeight: 700 }}>{SYMBOLS[i]}</span>{hx.toUpperCase()}</dt><dd>{pattern.counts[i].toLocaleString('en-IN')} stitches · about {info.th[i].skeins} skein{info.th[i].skeins > 1 ? 's' : ''}</dd></div>))}</dl></div>
        <p className="hint">Colours are shown as hex codes. Match them to the thread brand you use by eye or from the brand&apos;s own chart. Thread amounts are estimates (6-strand skein of 8 m, with extra for the back and waste), so buy a little extra.</p>
        <div className="row"><button type="button" className="tap" onClick={savePdf}>Download PDF</button><button type="button" className="btn2" onClick={print}>Print</button><button type="button" className="btn2" onClick={savePng}>Chart as PNG</button></div>
      </>}
      <p className="hint" role="status">{note}</p>
    </div>
  );
}
