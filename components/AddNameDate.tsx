'use client';
import { useEffect, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, jpegUnder, kbOf, makeCanvas, stemOf, toBlob } from '@/lib/imageTools';

const today = () => new Date().toISOString().slice(0, 10);
const FORMATS: [string, (d: Date) => string][] = [
  ['DD/MM/YYYY', d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`],
  ['DD-MM-YYYY', d => `${p2(d.getDate())}-${p2(d.getMonth() + 1)}-${d.getFullYear()}`],
  ['DD MMM YYYY', d => `${p2(d.getDate())} ${d.toLocaleString('en-GB', { month: 'short' })} ${d.getFullYear()}`],
  ['MM/DD/YYYY', d => `${p2(d.getMonth() + 1)}/${p2(d.getDate())}/${d.getFullYear()}`],
  ['YYYY-MM-DD', d => d.toISOString().slice(0, 10)],
];
const p2 = (n: number) => String(n).padStart(2, '0');
const POS = [['bl', 'Bottom left'], ['bc', 'Bottom centre'], ['br', 'Bottom right'], ['tl', 'Top left'], ['tr', 'Top right']] as const;

export function AddNameDate() {
  const slot = useImage();
  const [name, setName] = useState('');
  const [date, setDate] = useState(today());
  const [useDate, setUseDate] = useState(true);
  const [fmt, setFmt] = useState(0);
  const [pos, setPos] = useState<(typeof POS)[number][0]>('bc');
  const [size, setSize] = useState(6);
  const [colour, setColour] = useState('#000000');
  const [strip, setStrip] = useState(true);
  const [stripColour, setStripColour] = useState('#ffffff');
  const [kind, setKind] = useState<'jpg' | 'png'>('jpg');
  const [maxKb, setMaxKb] = useState('');
  const [note, setNote] = useState('');
  const view = useRef<HTMLCanvasElement>(null);

  const lines = [name.trim(), useDate && date ? FORMATS[fmt][1](new Date(`${date}T00:00:00`)) : ''].filter(Boolean);

  const draw = (c: HTMLCanvasElement) => {
    const im = slot.img!;
    c.width = im.width; c.height = im.height;
    const g = c.getContext('2d')!;
    g.drawImage(im.bitmap, 0, 0);
    if (!lines.length) return;
    const fs = Math.max(8, Math.round(im.height * size / 100));
    g.font = `700 ${fs}px system-ui, "Segoe UI", Arial, sans-serif`;
    g.textBaseline = 'top';
    const lh = fs * 1.2, pad = fs * 0.35;
    const w = Math.min(im.width, Math.max(...lines.map(l => g.measureText(l).width)) + pad * 2);
    const h = lines.length * lh + pad * 2 - (lh - fs) * 0.5;
    const x = pos.endsWith('l') ? 0 : pos.endsWith('r') ? im.width - w : (im.width - w) / 2;
    const y = pos.startsWith('t') ? 0 : im.height - h;
    if (strip) { g.fillStyle = stripColour; g.fillRect(x, y, w, h); }
    g.fillStyle = colour;
    lines.forEach((l, i) => g.fillText(l, x + pad, y + pad + i * lh, im.width - pad * 2));
  };
  useEffect(() => { if (slot.img && view.current) draw(view.current); });

  const save = async () => {
    if (!slot.img) return;
    setNote('Making the file…');
    const c = makeCanvas(slot.img.width, slot.img.height);
    draw(c);
    const stem = `${stemOf(slot.img.name)}-name-date`;
    if (kind === 'png') { const b = await toBlob(c, 'image/png'); download(b, `${stem}.png`); setNote(`Saved ${stem}.png · ${kbOf(b.size)}`); return; }
    const cap = Number(maxKb);
    if (cap > 0) {
      const r = await jpegUnder(c, cap * 1024);
      if (!r) { setNote('Could not get the picture under that size. Try a bigger limit.'); return; }
      download(r.blob, `${stem}.jpg`);
      setNote(`Saved ${stem}.jpg · ${kbOf(r.blob.size)}${r.scaled ? ` · picture reduced to ${r.canvas.width}×${r.canvas.height} px to fit the limit` : ''}`);
    } else { const b = await toBlob(c, 'image/jpeg', 0.92); download(b, `${stem}.jpg`); setNote(`Saved ${stem}.jpg · ${kbOf(b.size)}`); }
  };

  return (
    <div className="tool-box">
      <PhotoDrop slot={slot} note="JPG, PNG or WebP. Your photo never leaves this device." />
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Name</span><input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" maxLength={60} /></label>
        <label><span>Date</span><input type="date" value={date} onChange={e => setDate(e.target.value)} disabled={!useDate} /></label>
        <label><span>Date style</span><select value={fmt} onChange={e => setFmt(Number(e.target.value))} disabled={!useDate}>{FORMATS.map((f, i) => <option key={f[0]} value={i}>{f[0]}</option>)}</select></label>
        <label className="tick"><input type="checkbox" checked={useDate} onChange={e => setUseDate(e.target.checked)} /><span>Print the date</span></label>
        <label><span>Position</span><select value={pos} onChange={e => setPos(e.target.value as typeof pos)}>{POS.map(p => <option key={p[0]} value={p[0]}>{p[1]}</option>)}</select></label>
        <label><span>Text size ({size}% of height)</span><input type="range" min={2} max={14} step={0.5} value={size} onChange={e => setSize(Number(e.target.value))} /></label>
        <label><span>Text colour</span><input type="color" value={colour} onChange={e => setColour(e.target.value)} /></label>
        <label className="tick"><input type="checkbox" checked={strip} onChange={e => setStrip(e.target.checked)} /><span>Plain strip behind text</span></label>
        {strip && <label><span>Strip colour</span><input type="color" value={stripColour} onChange={e => setStripColour(e.target.value)} /></label>}
        <label><span>Save as</span><select value={kind} onChange={e => setKind(e.target.value as 'jpg' | 'png')}><option value="jpg">JPG</option><option value="png">PNG</option></select></label>
        {kind === 'jpg' && <label><span>Largest file size in KB (optional)</span><input inputMode="numeric" value={maxKb} onChange={e => setMaxKb(e.target.value.replace(/\D/g, ''))} placeholder="for example 50" /></label>}
      </div>
      {slot.img ? <canvas ref={view} className="pv plain" aria-label="Preview of your photo with name and date" /> : <p className="hint">Choose a photo to see the preview.</p>}
      <div className="row"><button type="button" className="tap" disabled={!slot.img} onClick={save}>Download</button>{slot.img && <button type="button" className="btn2" onClick={slot.clear}>Remove photo</button>}</div>
      <p className="hint" role="status">{note}</p>
    </div>
  );
}
