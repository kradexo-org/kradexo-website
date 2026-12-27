'use client';
import { useEffect, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, makeCanvas, pointerPos, stemOf, toBlob } from '@/lib/imageTools';
import { zip } from '@/lib/zip';

const GRIDS: [string, number, number][] = [['3 × 3 (9 posts)', 3, 3], ['3 × 2 (6 posts)', 3, 2], ['3 × 1 (3 posts, wide)', 3, 1], ['3 × 4 (12 posts)', 3, 4], ['2 × 3 (6 posts)', 2, 3], ['2 × 2 (4 posts)', 2, 2], ['1 × 3 (3 posts, tall)', 1, 3]];
const TILES: [string, number, number][] = [['3:4 portrait (1080 × 1440)', 1080, 1440], ['1:1 square (1080 × 1080)', 1080, 1080], ['4:5 portrait (1080 × 1350)', 1080, 1350]];

export function InstagramGrid() {
  const slot = useImage();
  const [g, setG] = useState(0), [t, setT] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [kind, setKind] = useState<'jpg' | 'png'>('jpg');
  const [gapPx, setGapPx] = useState(0);
  const [note, setNote] = useState('');
  const view = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [, cols, rows] = GRIDS[g];
  const [, tw, th] = TILES[t];
  const gap = gapPx; // pixels between tiles that are cut away (a "gutter" look)
  const totalW = cols * tw + (cols - 1) * gap, totalH = rows * th + (rows - 1) * gap;

  useEffect(() => { setZoom(1); setOff({ x: 0, y: 0 }); }, [slot.img, g, t]);

  const whole = (): HTMLCanvasElement => {
    const im = slot.img!;
    const c = makeCanvas(totalW, totalH);
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    const k = Math.max(c.width / im.width, c.height / im.height) * zoom;
    const dw = im.width * k, dh = im.height * k;
    x.imageSmoothingQuality = 'high';
    x.drawImage(im.bitmap, (c.width - dw) / 2 + off.x * c.width, (c.height - dh) / 2 + off.y * c.height, dw, dh);
    return c;
  };
  // Tile i in reading order is row-major from the top left. Instagram shows the newest post first, so the post order is reversed.
  const tileOrder = Array.from({ length: cols * rows }, (_, i) => cols * rows - i); // post number for reading position i
  useEffect(() => {
    if (!slot.img || !view.current) return;
    const v = view.current, w = whole();
    v.width = 360; v.height = Math.round(360 * totalH / totalW);
    const x = v.getContext('2d')!;
    x.drawImage(w, 0, 0, v.width, v.height);
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1.5; x.fillStyle = 'rgba(0,0,0,.55)'; x.font = '700 16px system-ui';
    const sx = v.width / totalW, sy = v.height / totalH;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      x.strokeRect(c * (tw + gap) * sx, r * (th + gap) * sy, tw * sx, th * sy);
      const n = tileOrder[r * cols + c], bx = c * (tw + gap) * sx + 6, by = r * (th + gap) * sy + 6;
      x.fillRect(bx, by, 26, 22); x.fillStyle = '#fff'; x.fillText(String(n), bx + 5, by + 17); x.fillStyle = 'rgba(0,0,0,.55)';
    }
  });

  const save = async () => {
    setNote('Cutting the pieces…');
    const w = whole(), files = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const piece = makeCanvas(tw, th);
      piece.getContext('2d')!.drawImage(w, c * (tw + gap), r * (th + gap), tw, th, 0, 0, tw, th);
      const n = tileOrder[r * cols + c];
      files.push({ n, name: `${String(n).padStart(2, '0')}-post-${stemOf(slot.img!.name)}.${kind}`, blob: await toBlob(piece, kind === 'png' ? 'image/png' : 'image/jpeg', 0.95) });
    }
    files.sort((a, b) => a.n - b.n);
    download(await zip(files), `instagram-grid-${cols}x${rows}.zip`);
    setNote(`Saved ${files.length} pieces. Post file 01 first and file ${String(files.length).padStart(2, '0')} last, so the pieces line up on your profile.`);
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag.current = { ...pointerPos(e, view.current!), ox: off.x, oy: off.y }; };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => { if (!drag.current) return; const p = pointerPos(e, view.current!), c = view.current!; setOff({ x: drag.current.ox + (p.x - drag.current.x) / c.width, y: drag.current.oy + (p.y - drag.current.y) / c.height }); };

  return (
    <div className="tool-box">
      <PhotoDrop slot={slot} label="Choose or drop one big picture" note="A large, sharp photo works best: at least 1080 px wide per column." />
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Grid</span><select value={g} onChange={e => setG(Number(e.target.value))}>{GRIDS.map((x, i) => <option key={x[0]} value={i}>{x[0]}</option>)}</select></label>
        <label><span>Shape of each post</span><select value={t} onChange={e => setT(Number(e.target.value))}>{TILES.map((x, i) => <option key={x[0]} value={i}>{x[0]}</option>)}</select></label>
        <label><span>Gap cut out between pieces (px)</span><input type="number" min={0} max={60} value={gapPx} onChange={e => setGapPx(Math.max(0, Number(e.target.value)))} /></label>
        <label><span>Save as</span><select value={kind} onChange={e => setKind(e.target.value as 'jpg' | 'png')}><option value="jpg">JPG</option><option value="png">PNG</option></select></label>
      </div>
      <p className="hint">Instagram has changed how profile grids crop posts. Look at how your own profile shows posts (square or tall) and pick the matching shape. The numbers on the preview are the order to post in.</p>
      {slot.img && <>
        <canvas ref={view} className="pv plain" style={{ cursor: 'grab', width: 'min(360px,100%)' }} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} aria-label="Grid preview. Drag to move the picture." />
        <label className="fields wide"><span>Zoom (drag the picture to reposition)</span><input type="range" min={1} max={3} step={0.01} value={zoom} onChange={e => setZoom(Number(e.target.value))} /></label>
      </>}
      <div className="row"><button type="button" className="tap" disabled={!slot.img} onClick={save}>Download pieces (ZIP)</button></div>
      <p className="hint" role="status">{note}</p>
    </div>
  );
}
