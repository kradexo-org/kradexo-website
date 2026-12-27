'use client';
import { useEffect, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, jpegUnder, kbOf, makeCanvas, toBlob } from '@/lib/imageTools';

type Layout = 'stack' | 'side';
const PRESETS: [string, number, number, number][] = [['200 × 280 px, photo above signature', 200, 280, 75], ['300 × 400 px, photo above signature', 300, 400, 78], ['400 × 300 px, side by side', 400, 300, 60]];

export function PhotoSignatureJoiner() {
  const photo = useImage(), sign = useImage();
  const [layout, setLayout] = useState<Layout>('stack');
  const [w, setW] = useState('300'), [h, setH] = useState('400');
  const [share, setShare] = useState(78);
  const [fill, setFill] = useState(false);
  const [gap, setGap] = useState(0);
  const [bg, setBg] = useState('#ffffff');
  const [maxKb, setMaxKb] = useState('');
  const [note, setNote] = useState('');
  const view = useRef<HTMLCanvasElement>(null);

  const W = Math.min(4000, Math.max(20, Number(w) || 300)), H = Math.min(4000, Math.max(20, Number(h) || 400));

  const draw = (c: HTMLCanvasElement) => {
    c.width = W; c.height = H;
    const g = c.getContext('2d')!;
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const stack = layout === 'stack';
    const total = stack ? H : W;
    const a = Math.round((total - gap) * share / 100), b = total - gap - a;
    const boxes = stack ? [[0, 0, W, a], [0, a + gap, W, b]] : [[0, 0, a, H], [a + gap, 0, b, H]];
    [photo, sign].forEach((s, i) => {
      if (!s.img) return;
      const [x, y, bw, bh] = boxes[i];
      const k = fill ? Math.max(bw / s.img.width, bh / s.img.height) : Math.min(bw / s.img.width, bh / s.img.height);
      const dw = s.img.width * k, dh = s.img.height * k;
      g.save(); g.beginPath(); g.rect(x, y, bw, bh); g.clip();
      g.imageSmoothingQuality = 'high';
      g.drawImage(s.img.bitmap, x + (bw - dw) / 2, y + (bh - dh) / 2, dw, dh);
      g.restore();
    });
  };
  useEffect(() => { if (view.current && (photo.img || sign.img)) draw(view.current); });

  const save = async () => {
    const c = makeCanvas(W, H); draw(c);
    const cap = Number(maxKb);
    if (cap > 0) {
      const r = await jpegUnder(c, cap * 1024);
      if (!r) { setNote('Could not get under that size. Try a bigger limit or a smaller picture.'); return; }
      download(r.blob, 'photo-with-signature.jpg');
      setNote(`Saved · ${r.canvas.width}×${r.canvas.height} px · ${kbOf(r.blob.size)}${r.scaled ? ' (reduced in size to fit your limit)' : ''}`);
    } else { const bl = await toBlob(c, 'image/jpeg', 0.92); download(bl, 'photo-with-signature.jpg'); setNote(`Saved · ${W}×${H} px · ${kbOf(bl.size)}`); }
  };

  return (
    <div className="tool-box">
      <div className="fields"><PhotoDrop slot={photo} label="1. Choose your photo" /><PhotoDrop slot={sign} label="2. Choose your signature" note="Sign on white paper and take a straight, well-lit picture." /></div>
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Ready-made size</span><select onChange={e => { const p = PRESETS[Number(e.target.value)]; if (!p) return; setW(String(p[1])); setH(String(p[2])); setShare(p[3]); setLayout(p[0].includes('side') ? 'side' : 'stack'); }} defaultValue=""><option value="" disabled>Pick one (optional)</option>{PRESETS.map((p, i) => <option key={p[0]} value={i}>{p[0]}</option>)}</select></label>
        <label><span>Width (px)</span><input inputMode="numeric" value={w} onChange={e => setW(e.target.value.replace(/\D/g, ''))} /></label>
        <label><span>Height (px)</span><input inputMode="numeric" value={h} onChange={e => setH(e.target.value.replace(/\D/g, ''))} /></label>
        <label><span>Layout</span><select value={layout} onChange={e => setLayout(e.target.value as Layout)}><option value="stack">Photo above signature</option><option value="side">Photo left, signature right</option></select></label>
        <label><span>Photo takes {share}% of the space</span><input type="range" min={30} max={90} value={share} onChange={e => setShare(Number(e.target.value))} /></label>
        <label><span>Gap between (px)</span><input type="number" min={0} max={100} value={gap} onChange={e => setGap(Math.max(0, Number(e.target.value)))} /></label>
        <label><span>Background</span><input type="color" value={bg} onChange={e => setBg(e.target.value)} /></label>
        <label className="tick"><input type="checkbox" checked={fill} onChange={e => setFill(e.target.checked)} /><span>Fill each box (crops the edges)</span></label>
        <label><span>Largest file size in KB (optional)</span><input inputMode="numeric" value={maxKb} onChange={e => setMaxKb(e.target.value.replace(/\D/g, ''))} placeholder="for example 100" /></label>
      </div>
      {(photo.img || sign.img) ? <canvas ref={view} className="pv plain" aria-label="Preview of the joined picture" /> : <p className="hint">Choose a photo and a signature to see the joined picture.</p>}
      <div className="row"><button type="button" className="tap" disabled={!photo.img && !sign.img} onClick={save}>Download JPG</button></div>
      <p className="hint" role="status">{note}</p>
      <p className="hint">Form rules change from year to year. Check the size, shape and file limit in your own form&apos;s notice and set them above.</p>
    </div>
  );
}
