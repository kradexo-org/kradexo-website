'use client';
import { useEffect, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, makeCanvas, stemOf, toBlob, kbOf } from '@/lib/imageTools';

const BGS: [string, string, string][] = [
  ['Ocean', '#0ea5e9', '#6366f1'], ['Sunset', '#f97316', '#db2777'], ['Forest', '#10b981', '#0f766e'], ['Violet', '#8b5cf6', '#ec4899'],
  ['Night', '#0f172a', '#334155'], ['Peach', '#fde68a', '#fca5a5'], ['Snow', '#f8fafc', '#e2e8f0'],
];
const RATIOS: [string, number][] = [['Fit the screenshot', 0], ['1:1 square', 1], ['4:5 portrait', 4 / 5], ['16:9 wide', 16 / 9], ['4:3', 4 / 3]];
type Frame = 'none' | 'browser' | 'window';

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export function ScreenshotBeautifier() {
  const slot = useImage();
  const [bg, setBg] = useState(0);
  const [custom, setCustom] = useState(false);
  const [c1, setC1] = useState('#0ea5e9'), [c2, setC2] = useState('#6366f1');
  const [angle, setAngle] = useState(135);
  const [pad, setPad] = useState(8);
  const [radius, setRadius] = useState(2.5);
  const [shadow, setShadow] = useState(30);
  const [frame, setFrame] = useState<Frame>('browser');
  const [ratio, setRatio] = useState(0);
  const [scale, setScale] = useState(1);
  const [note, setNote] = useState('');
  const view = useRef<HTMLCanvasElement>(null);

  const colours = custom ? [c1, c2] : [BGS[bg][1], BGS[bg][2]];

  const draw = (c: HTMLCanvasElement, k: number) => {
    const im = slot.img!;
    const barH = frame === 'none' ? 0 : Math.max(24, Math.round(im.width * 0.03));
    const shotW = im.width, shotH = im.height + barH;
    const p = Math.round(Math.max(shotW, shotH) * pad / 100);
    let W = shotW + 2 * p, H = shotH + 2 * p;
    const R = RATIOS[ratio][1];
    if (R) { if (W / H < R) W = Math.round(H * R); else H = Math.round(W / R); }
    // keep export a sensible size
    const limit = 5000 / Math.max(W, H);
    const s = Math.min(k, limit < 1 ? limit : k);
    c.width = Math.round(W * s); c.height = Math.round(H * s);
    const g = c.getContext('2d')!;
    g.scale(s, s);
    const a = (angle * Math.PI) / 180, cx = W / 2, cy = H / 2, r = Math.hypot(W, H) / 2;
    const grad = g.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    grad.addColorStop(0, colours[0]); grad.addColorStop(1, colours[1]);
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    const x = (W - shotW) / 2, y = (H - shotH) / 2, rad = Math.round(Math.min(shotW, shotH) * radius / 100);
    if (shadow) { g.save(); g.shadowColor = `rgba(0,0,0,${shadow / 60})`; g.shadowBlur = shadow * (shotW / 400); g.shadowOffsetY = shadow * (shotW / 1200); rr(g, x, y, shotW, shotH, rad); g.fillStyle = '#fff'; g.fill(); g.restore(); }
    g.save(); rr(g, x, y, shotW, shotH, rad); g.clip();
    if (barH) {
      g.fillStyle = frame === 'browser' ? '#e5e7eb' : '#f3f4f6'; g.fillRect(x, y, shotW, barH);
      const dot = barH * 0.17;
      ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(x + barH * 0.55 + i * dot * 3, y + barH / 2, dot, 0, 7); g.fill(); });
      if (frame === 'browser') { g.fillStyle = '#fff'; rr(g, x + barH * 2.2, y + barH * 0.22, shotW - barH * 3, barH * 0.56, barH * 0.28); g.fill(); }
    }
    g.drawImage(im.bitmap, x, y + barH, im.width, im.height);
    g.restore();
  };
  useEffect(() => { if (slot.img && view.current) { draw(view.current, 0.5); } });

  const save = async () => {
    const c = makeCanvas(1, 1); draw(c, scale);
    const b = await toBlob(c, 'image/png');
    download(b, `${stemOf(slot.img!.name)}-beautified.png`);
    setNote(`Saved · ${c.width}×${c.height} px · ${kbOf(b.size)}`);
  };

  return (
    <div className="tool-box">
      <PhotoDrop slot={slot} label="Choose, drop or paste a screenshot" note="You can paste straight from the clipboard with Ctrl + V." />
      {slot.img && <>
        <canvas ref={view} className="pv plain" aria-label="Preview of the beautified screenshot" />
        <div className="fields sm">
          <label><span>Background</span><div className="sw" role="group" aria-label="Background">{BGS.map((b, i) => <button key={b[0]} type="button" aria-label={b[0]} aria-pressed={!custom && bg === i} style={{ background: `linear-gradient(135deg,${b[1]},${b[2]})` }} onClick={() => { setBg(i); setCustom(false); }} />)}<button type="button" aria-label="Custom colours" aria-pressed={custom} style={{ background: 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)' }} onClick={() => setCustom(true)} /></div></label>
          {custom && <><label><span>Colour 1</span><input type="color" value={c1} onChange={e => setC1(e.target.value)} /></label><label><span>Colour 2</span><input type="color" value={c2} onChange={e => setC2(e.target.value)} /></label></>}
          <label><span>Gradient angle ({angle}°)</span><input type="range" min={0} max={360} value={angle} onChange={e => setAngle(Number(e.target.value))} /></label>
          <label><span>Padding ({pad}%)</span><input type="range" min={0} max={25} value={pad} onChange={e => setPad(Number(e.target.value))} /></label>
          <label><span>Rounded corners ({radius}%)</span><input type="range" min={0} max={8} step={0.5} value={radius} onChange={e => setRadius(Number(e.target.value))} /></label>
          <label><span>Shadow ({shadow})</span><input type="range" min={0} max={60} value={shadow} onChange={e => setShadow(Number(e.target.value))} /></label>
          <label><span>Window frame</span><select value={frame} onChange={e => setFrame(e.target.value as Frame)}><option value="browser">Browser bar</option><option value="window">Window dots</option><option value="none">None</option></select></label>
          <label><span>Canvas shape</span><select value={ratio} onChange={e => setRatio(Number(e.target.value))}>{RATIOS.map((r, i) => <option key={r[0]} value={i}>{r[0]}</option>)}</select></label>
          <label><span>Export size</span><select value={scale} onChange={e => setScale(Number(e.target.value))}><option value={1}>1× (same pixels)</option><option value={2}>2× (sharper)</option></select></label>
        </div>
        <div className="row"><button type="button" className="tap" onClick={save}>Download PNG</button></div>
      </>}
      <p className="hint" role="status">{note}</p>
    </div>
  );
}
