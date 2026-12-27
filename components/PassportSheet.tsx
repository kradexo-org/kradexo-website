'use client';
import { useEffect, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, kbOf, makeCanvas, pointerPos, stemOf, toBlob, withDpi } from '@/lib/imageTools';

const DPI = 300;
const mmPx = (mm: number) => Math.round((mm / 25.4) * DPI);
const SIZES: [string, number, number][] = [['35 × 45 mm', 35, 45], ['2 × 2 inch (51 × 51 mm)', 50.8, 50.8], ['30 × 40 mm', 30, 40], ['25 × 35 mm', 25, 35], ['Custom', 0, 0]];
const PAPERS: [string, number, number][] = [['A4 (210 × 297 mm)', 210, 297], ['4 × 6 inch (102 × 152 mm)', 101.6, 152.4], ['5 × 7 inch (127 × 178 mm)', 127, 177.8], ['A5 (148 × 210 mm)', 148, 210]];

export function PassportSheet() {
  const slot = useImage();
  const [size, setSize] = useState(0);
  const [cw, setCw] = useState('35'), [ch, setCh] = useState('45');
  const [paper, setPaper] = useState(0);
  const [land, setLand] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 }); // image centre offset, in fractions of the frame
  const [copies, setCopies] = useState('');
  const [gap, setGap] = useState(2), [margin, setMargin] = useState(5);
  const [cut, setCut] = useState(true);
  const [note, setNote] = useState('');
  const frame = useRef<HTMLCanvasElement>(null), sheet = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const pw = size === SIZES.length - 1 ? Math.min(200, Math.max(10, Number(cw) || 35)) : SIZES[size][1];
  const ph = size === SIZES.length - 1 ? Math.min(280, Math.max(10, Number(ch) || 45)) : SIZES[size][2];
  const [pW0, pH0] = [PAPERS[paper][1], PAPERS[paper][2]];
  const [paperW, paperH] = land ? [pH0, pW0] : [pW0, pH0];
  const cols = Math.max(0, Math.floor((paperW - 2 * margin + gap) / (pw + gap)));
  const rows = Math.max(0, Math.floor((paperH - 2 * margin + gap) / (ph + gap)));
  const fit = cols * rows;
  const count = Math.min(fit, Number(copies) > 0 ? Number(copies) : fit);

  useEffect(() => { setZoom(1); setOff({ x: 0, y: 0 }); }, [slot.img, pw, ph]);

  // One passport photo at 300 DPI, from the pan and zoom
  const render = (): HTMLCanvasElement => {
    const im = slot.img!;
    const c = makeCanvas(mmPx(pw), mmPx(ph));
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    const cover = Math.max(c.width / im.width, c.height / im.height) * zoom;
    const dw = im.width * cover, dh = im.height * cover;
    g.imageSmoothingQuality = 'high';
    g.drawImage(im.bitmap, (c.width - dw) / 2 + off.x * c.width, (c.height - dh) / 2 + off.y * c.height, dw, dh);
    return c;
  };

  useEffect(() => {
    if (!slot.img || !frame.current) return;
    const photo = render(), v = frame.current;
    v.width = 300; v.height = Math.round(300 * ph / pw);
    v.getContext('2d')!.drawImage(photo, 0, 0, v.width, v.height);
  });

  const makeSheet = (): HTMLCanvasElement => {
    const photo = render();
    const c = makeCanvas(mmPx(paperW), mmPx(paperH));
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    const gridW = cols * pw + (cols - 1) * gap, gridH = rows * ph + (rows - 1) * gap;
    const x0 = (paperW - gridW) / 2, y0 = margin;
    for (let i = 0; i < count; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const x = mmPx(x0 + col * (pw + gap)), y = mmPx(y0 + row * (ph + gap));
      g.drawImage(photo, x, y, photo.width, photo.height);
      if (cut) { g.strokeStyle = '#9ca3af'; g.lineWidth = 2; g.setLineDash([12, 8]); g.strokeRect(x - 1, y - 1, photo.width + 2, photo.height + 2); }
    }
    return c;
  };
  useEffect(() => {
    if (!slot.img || !sheet.current || !fit) return;
    const s = makeSheet(), v = sheet.current;
    v.width = 420; v.height = Math.round(420 * paperH / paperW);
    v.getContext('2d')!.drawImage(s, 0, 0, v.width, v.height);
  });

  const stem = slot.img ? stemOf(slot.img.name) : 'passport';
  const saveImage = async (type: 'png' | 'jpg') => {
    setNote('Making the sheet…');
    const b = await withDpi(await toBlob(makeSheet(), type === 'png' ? 'image/png' : 'image/jpeg', 0.95), DPI);
    download(b, `${stem}-sheet.${type}`);
    setNote(`Saved ${stem}-sheet.${type} · ${mmPx(paperW)}×${mmPx(paperH)} px at ${DPI} DPI · ${kbOf(b.size)}. Print it at 100% / "Actual size".`);
  };
  const savePdf = async () => {
    setNote('Making the PDF…');
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.create();
    const pt = (mm: number) => (mm / 25.4) * 72;
    const page = doc.addPage([pt(paperW), pt(paperH)]);
    const jpg = await doc.embedJpg(new Uint8Array(await (await toBlob(makeSheet(), 'image/jpeg', 0.95)).arrayBuffer()));
    page.drawImage(jpg, { x: 0, y: 0, width: pt(paperW), height: pt(paperH) });
    const bytes = await doc.save();
    download(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${stem}-sheet.pdf`);
    setNote('Saved the PDF. The page is the true paper size: print it at 100% (Actual size), not "Fit to page".');
  };
  const print = async () => {
    const url = URL.createObjectURL(await toBlob(makeSheet(), 'image/png'));
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
    f.srcdoc = `<!doctype html><title>Passport photos</title><style>@page{size:${paperW}mm ${paperH}mm;margin:0}html,body{margin:0}img{display:block;width:${paperW}mm;height:${paperH}mm}</style><img src="${url}">`;
    f.onload = () => { setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => { f.remove(); URL.revokeObjectURL(url); }, 60000); }, 300); };
    document.body.appendChild(f);
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag.current = { ...pointerPos(e, frame.current!), ox: off.x, oy: off.y }; };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return; const p = pointerPos(e, frame.current!), c = frame.current!;
    setOff({ x: drag.current.ox + (p.x - drag.current.x) / c.width, y: drag.current.oy + (p.y - drag.current.y) / c.height });
  };

  return (
    <div className="tool-box">
      <PhotoDrop slot={slot} label="Choose or drop a photo of the face" note="A plain background and a straight look at the camera work best." />
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Photo size</span><select value={size} onChange={e => setSize(Number(e.target.value))}>{SIZES.map((s, i) => <option key={s[0]} value={i}>{s[0]}</option>)}</select></label>
        {size === SIZES.length - 1 && <><label><span>Width (mm)</span><input inputMode="decimal" value={cw} onChange={e => setCw(e.target.value.replace(/[^\d.]/g, ''))} /></label><label><span>Height (mm)</span><input inputMode="decimal" value={ch} onChange={e => setCh(e.target.value.replace(/[^\d.]/g, ''))} /></label></>}
        <label><span>Paper</span><select value={paper} onChange={e => setPaper(Number(e.target.value))}>{PAPERS.map((s, i) => <option key={s[0]} value={i}>{s[0]}</option>)}</select></label>
        <label className="tick"><input type="checkbox" checked={land} onChange={e => setLand(e.target.checked)} /><span>Landscape paper</span></label>
        <label><span>Copies (empty = as many as fit: {fit})</span><input inputMode="numeric" value={copies} onChange={e => setCopies(e.target.value.replace(/\D/g, ''))} /></label>
        <label><span>Gap between photos (mm)</span><input type="number" min={0} max={20} step={0.5} value={gap} onChange={e => setGap(Math.max(0, Number(e.target.value)))} /></label>
        <label><span>Page margin (mm)</span><input type="number" min={0} max={40} step={0.5} value={margin} onChange={e => setMargin(Math.max(0, Number(e.target.value)))} /></label>
        <label className="tick"><input type="checkbox" checked={cut} onChange={e => setCut(e.target.checked)} /><span>Dotted cut lines</span></label>
      </div>
      {slot.img && (
        <div className="fields" style={{ marginTop: 14, alignItems: 'start' }}>
          <div>
            <p className="sub">1. Crop: drag the photo, use the slider to zoom</p>
            <canvas ref={frame} className="pv plain" style={{ cursor: 'grab', width: 'min(300px,100%)' }} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} aria-label={`Crop frame ${pw} by ${ph} millimetres`} />
            <label className="fields wide"><span>Zoom</span><input type="range" min={0.5} max={3} step={0.01} value={zoom} onChange={e => setZoom(Number(e.target.value))} aria-label="Zoom" /></label>
            <button type="button" className="chip" onClick={() => { setZoom(1); setOff({ x: 0, y: 0 }); }}>Reset crop</button>
          </div>
          <div>
            <p className="sub">2. Sheet: {count} photo{count === 1 ? '' : 's'} of {pw}×{ph} mm on {PAPERS[paper][0].split(' (')[0]}</p>
            {fit ? <canvas ref={sheet} className="pv plain" style={{ width: 'min(420px,100%)' }} aria-label="Preview of the print sheet" /> : <p className="hint err" role="alert">This photo size does not fit on this paper with the margin and gap you chose.</p>}
          </div>
        </div>
      )}
      <div className="row">
        <button type="button" className="tap" disabled={!slot.img || !fit} onClick={savePdf}>Download PDF</button>
        <button type="button" className="btn2" disabled={!slot.img || !fit} onClick={() => saveImage('jpg')}>JPG</button>
        <button type="button" className="btn2" disabled={!slot.img || !fit} onClick={() => saveImage('png')}>PNG</button>
        <button type="button" className="btn2" disabled={!slot.img || !fit} onClick={print}>Print</button>
      </div>
      <p className="hint" role="status">{note}</p>
      <p className="hint">Sizes differ between passport, visa and exam forms. Check the size, background and face position in your own form&apos;s notice. This tool only crops and lays out; it does not check whether a photo will be accepted.</p>
    </div>
  );
}
