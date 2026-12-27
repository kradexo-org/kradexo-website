'use client';
import { useEffect, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, jpegUnder, kbOf, makeCanvas, stemOf, toBlob } from '@/lib/imageTools';

const PRESETS: [string, number, number, number][] = [['140 × 60 px, up to 20 KB', 140, 60, 20], ['200 × 80 px, up to 30 KB', 200, 80, 30], ['300 × 100 px, up to 50 KB', 300, 100, 50]];
type Fit = 'contain' | 'stretch' | 'cover';

export function SignatureResize() {
  const slot = useImage();
  const [w, setW] = useState('140'), [h, setH] = useState('60'), [kb, setKb] = useState('20');
  const [fit, setFit] = useState<Fit>('contain');
  const [trim, setTrim] = useState(true);
  const [kind, setKind] = useState<'jpg' | 'png'>('jpg');
  const [fail, setFail] = useState('');
  const [out, setOut] = useState<{ blob: Blob; w: number; h: number; url: string; note: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const cur = useRef('');

  const W = Math.min(4000, Math.max(8, Number(w) || 140)), H = Math.min(4000, Math.max(8, Number(h) || 60));

  // Remove the empty white border around the ink so the signature fills the box
  const trimmed = () => {
    const im = slot.img!;
    const c = makeCanvas(im.width, im.height);
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im.bitmap, 0, 0);
    if (!trim) return c;
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      if (d[i] + d[i + 1] + d[i + 2] < 3 * 215) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return c;
    const m = Math.round(Math.max(c.width, c.height) * 0.01);
    x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(c.width - 1, x1 + m); y1 = Math.min(c.height - 1, y1 + m);
    const t = makeCanvas(x1 - x0 + 1, y1 - y0 + 1);
    t.getContext('2d')!.drawImage(c, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
    return t;
  };

  const run = async () => {
    if (!slot.img) return;
    setBusy(true); setFail('');
    const src = trimmed();
    const c = makeCanvas(W, H);
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
    if (fit === 'stretch') g.drawImage(src, 0, 0, W, H);
    else {
      const k = fit === 'contain' ? Math.min(W / src.width, H / src.height) : Math.max(W / src.width, H / src.height);
      const dw = src.width * k, dh = src.height * k;
      // big downscale in two steps keeps thin pen lines visible
      let from: HTMLCanvasElement = src;
      while (from.width * 0.5 > dw) { const half = makeCanvas(from.width / 2, from.height / 2); half.getContext('2d')!.drawImage(from, 0, 0, half.width, half.height); from = half; }
      g.drawImage(from, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    const cap = Number(kb);
    let blob: Blob, note = '';
    if (kind === 'png') { blob = await toBlob(c, 'image/png'); if (cap && blob.size > cap * 1024) note = `PNG is ${kbOf(blob.size)}, above your ${cap} KB limit. Choose JPG to compress further.`; }
    else if (cap > 0) {
      const r = await jpegUnder(c, cap * 1024);
      if (!r) { setOut(null); setBusy(false); setFail(`This picture cannot be made smaller than ${cap} KB, even at the lowest quality. Allow a larger file size or a bigger pixel size.`); return; }
      blob = r.blob; note = r.scaled ? `The picture had to be made smaller (${r.canvas.width}×${r.canvas.height} px) to fit ${cap} KB.` : `Quality ${Math.round(r.quality * 100)}%.`;
    } else blob = await toBlob(c, 'image/jpeg', 0.92);
    if (cur.current) URL.revokeObjectURL(cur.current);
    cur.current = URL.createObjectURL(blob);
    setOut({ blob, w: W, h: H, url: cur.current, note });
    setBusy(false);
  };
  useEffect(() => { setOut(null); }, [slot.img]);
  useEffect(() => () => { if (cur.current) URL.revokeObjectURL(cur.current); }, []);

  return (
    <div className="tool-box">
      <PhotoDrop slot={slot} label="Choose or drop your signature picture" note="A phone photo of a signature on white paper works well." />
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Ready-made size</span><select defaultValue="" onChange={e => { const p = PRESETS[Number(e.target.value)]; if (p) { setW(String(p[1])); setH(String(p[2])); setKb(String(p[3])); } }}><option value="" disabled>Pick one (optional)</option>{PRESETS.map((p, i) => <option key={p[0]} value={i}>{p[0]}</option>)}</select></label>
        <label><span>Width (px)</span><input inputMode="numeric" value={w} onChange={e => setW(e.target.value.replace(/\D/g, ''))} /></label>
        <label><span>Height (px)</span><input inputMode="numeric" value={h} onChange={e => setH(e.target.value.replace(/\D/g, ''))} /></label>
        <label><span>Largest file size (KB)</span><input inputMode="numeric" value={kb} onChange={e => setKb(e.target.value.replace(/\D/g, ''))} placeholder="leave empty for none" /></label>
        <label><span>Fit</span><select value={fit} onChange={e => setFit(e.target.value as Fit)}><option value="contain">Keep the shape, add white space</option><option value="stretch">Stretch to the exact size</option><option value="cover">Fill the box, crop the edges</option></select></label>
        <label><span>Save as</span><select value={kind} onChange={e => setKind(e.target.value as 'jpg' | 'png')}><option value="jpg">JPG</option><option value="png">PNG</option></select></label>
        <label className="tick"><input type="checkbox" checked={trim} onChange={e => setTrim(e.target.checked)} /><span>Cut away the empty paper around the ink</span></label>
      </div>
      <div className="row"><button type="button" className="tap" disabled={!slot.img || busy} onClick={run}>{busy ? 'Working…' : 'Resize'}</button></div>
      <div className="result" role="status" aria-live="polite">
        {!out && slot.img && !busy && <p className="hint">Press Resize to make the file.</p>}
        {fail && <p className="hint err" role="alert">{fail}</p>}
        {out && <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={out.url} alt="Resized signature" width={out.w} height={out.h} style={{ border: '1px solid var(--line)', maxWidth: '100%', height: 'auto', background: '#fff' }} />
          <dl><div><dt>Size</dt><dd>{out.w}×{out.h} px</dd></div><div><dt>File</dt><dd>{kbOf(out.blob.size)}</dd></div></dl>
          {out.note && <p className="hint">{out.note}</p>}
          <button type="button" className="btn2" onClick={() => download(out.blob, `${stemOf(slot.img!.name)}-${out.w}x${out.h}.${kind}`)}>Download {kind.toUpperCase()}</button>
        </>}
        {!out && !busy && slot.img && Number(kb) > 0 && <></>}
      </div>
      <p className="hint">Check the exact size, file type and limit in your form&apos;s own notice. Presets here are only starting points.</p>
    </div>
  );
}
