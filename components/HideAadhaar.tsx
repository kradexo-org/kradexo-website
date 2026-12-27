'use client';
import { useEffect, useRef, useState } from 'react';
import { PhotoDrop, useImage } from './ImagePick';
import { download, kbOf, makeCanvas, pointerPos, stemOf, toBlob } from '@/lib/imageTools';

type Box = { x: number; y: number; w: number; h: number };
const FILLS = [['#000000', 'Black'], ['#ffffff', 'White'], ['#6b7280', 'Grey']];

export function HideAadhaar() {
  const slot = useImage();
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [live, setLive] = useState<Box | null>(null);
  const [fill, setFill] = useState('#000000');
  const [kind, setKind] = useState<'jpg' | 'png'>('jpg');
  const [note, setNote] = useState('');
  const view = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => { setBoxes([]); setLive(null); setNote(''); }, [slot.img]);

  const paint = (c: HTMLCanvasElement, list: Box[], outline: boolean) => {
    const im = slot.img!;
    c.width = im.width; c.height = im.height;
    const g = c.getContext('2d')!;
    g.drawImage(im.bitmap, 0, 0);
    g.fillStyle = fill;
    for (const b of list) g.fillRect(b.x, b.y, b.w, b.h);
    if (outline && live) { g.fillStyle = 'rgba(220,38,38,.35)'; g.fillRect(live.x, live.y, live.w, live.h); g.strokeStyle = '#dc2626'; g.lineWidth = Math.max(2, im.width / 400); g.strokeRect(live.x, live.y, live.w, live.h); }
  };
  useEffect(() => { if (slot.img && view.current) paint(view.current, boxes, true); });

  const rect = (a: { x: number; y: number }, b: { x: number; y: number }): Box => {
    const im = slot.img!;
    const x0 = Math.max(0, Math.min(a.x, b.x)), y0 = Math.max(0, Math.min(a.y, b.y)), x1 = Math.min(im.width, Math.max(a.x, b.x)), y1 = Math.min(im.height, Math.max(a.y, b.y));
    return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); start.current = pointerPos(e, view.current!); };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => { if (start.current) setLive(rect(start.current, pointerPos(e, view.current!))); };
  const up = () => {
    if (live && live.w > 4 && live.h > 4) setBoxes(b => [...b, live]);
    start.current = null; setLive(null);
  };

  const save = async () => {
    const c = makeCanvas(slot.img!.width, slot.img!.height);
    paint(c, boxes, false); // drawn from the decoded pixels: covered pixels are replaced, and no EXIF is carried over
    const b = await toBlob(c, kind === 'png' ? 'image/png' : 'image/jpeg', 0.92);
    download(b, `${stemOf(slot.img!.name)}-masked.${kind}`);
    setNote(`Saved · ${boxes.length} area${boxes.length === 1 ? '' : 's'} covered · ${kbOf(b.size)}. The hidden parts are gone from the file, and location and camera details were not copied.`);
  };

  return (
    <div className="tool-box">
      <p className="hint" style={{ marginTop: 0 }}>Draw boxes over what you want to hide. Boxes are filled with a solid colour, because blurring can sometimes be undone. Nothing is uploaded.</p>
      <PhotoDrop slot={slot} label="Choose or drop a photo or scan of your card" note="JPG, PNG or WebP. For a PDF, take a screenshot or use PDF to Image first." />
      {slot.img && <>
        <canvas ref={view} className="pv plain" style={{ cursor: 'crosshair' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Your picture. Drag to draw a box over the part to hide." />
        <div className="fields sm">
          <label><span>Fill colour</span><div className="sw" role="group" aria-label="Fill colour">{FILLS.map(([c, n]) => <button key={c} type="button" aria-pressed={fill === c} aria-label={n} style={{ background: c }} onClick={() => setFill(c)} />)}</div></label>
          <label><span>Save as</span><select value={kind} onChange={e => setKind(e.target.value as 'jpg' | 'png')}><option value="jpg">JPG</option><option value="png">PNG</option></select></label>
        </div>
        <div className="row">
          <button type="button" className="tap" disabled={!boxes.length} onClick={save}>Download masked picture</button>
          <button type="button" className="btn2" disabled={!boxes.length} onClick={() => setBoxes(b => b.slice(0, -1))}>Undo last box</button>
          <button type="button" className="btn2" disabled={!boxes.length} onClick={() => setBoxes([])}>Clear boxes</button>
        </div>
        <p className="hint">Boxes: {boxes.length}. For an Aadhaar card, cover the first 8 digits of the 12-digit number. The QR code also holds your details, so cover it too if you do not want to share them.</p>
        {!boxes.length && <p className="hint">Draw at least one box to enable the download.</p>}
      </>}
      <p className="hint" role="status">{note}</p>
    </div>
  );
}
