'use client';
import { useEffect, useRef, useState } from 'react';
import * as G from '@/lib/gradient';
import { fromHex, toHex } from '@/lib/color';

const KINDS: [G.Kind, string][] = [['linear', 'Linear'], ['radial', 'Radial'], ['conic', 'Conic']];
const ARROWS: [number, string][] = [[0, '↑'], [45, '↗'], [90, '→'], [135, '↘'], [180, '↓'], [225, '↙'], [270, '←'], [315, '↖']];
const MAX_STOPS = 10;

type S = G.Stop & { id: number };
let ids = 1;
const withIds = (g: G.Grad) => g.stops.map(s => ({ ...s, id: ids++ }));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// Ek stop: rang chunne wala + hex likhne ka dabba + jagah
function StopRow({ stop, n, active, canRemove, onChange, onRemove, onFocus }: {
  stop: S; n: number; active: boolean; canRemove: boolean; onChange: (s: Partial<G.Stop>) => void; onRemove: () => void; onFocus: () => void;
}) {
  const [draft, setDraft] = useState(stop.color);
  useEffect(() => setDraft(stop.color), [stop.color]);
  const bad = !fromHex(draft);
  return (
    <li className={active ? 'on' : undefined} onFocus={onFocus}>
      <input type="color" value={stop.color} aria-label={`Colour ${n}`} onChange={e => onChange({ color: e.target.value })} />
      <input type="text" className="gg-hex" value={draft} aria-label={`Colour ${n} hex code`} aria-invalid={bad} spellCheck={false} maxLength={7}
        onChange={e => { setDraft(e.target.value); const c = fromHex(e.target.value); if (c) onChange({ color: toHex(c) }); }} onBlur={() => setDraft(stop.color)} />
      <label className="gg-pos">
        <input type="number" min={0} max={100} value={Math.round(stop.pos)} aria-label={`Colour ${n} position`}
          onChange={e => { const v = Number(e.target.value); if (Number.isFinite(v)) onChange({ pos: clamp(v, 0, 100) }); }} />
        <span>%</span>
      </label>
      <button type="button" className="chip" aria-label={`Remove colour ${n}`} disabled={!canRemove} onClick={onRemove}>✕</button>
    </li>
  );
}

export function GradientGenerator() {
  const [g, setG] = useState<Omit<G.Grad, 'stops'>>(G.DEFAULT);
  const [stops, setStops] = useState<S[]>(() => withIds(G.DEFAULT));
  const [active, setActive] = useState(stops[0].id);
  const [size, setSize] = useState({ w: '1920', h: '1080' });
  const [copied, setCopied] = useState('');
  const bar = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const dragging = useRef<number | null>(null);

  const grad: G.Grad = { ...g, stops: stops.map(({ color, pos }) => ({ color, pos })) };
  const code = G.cssBlock(grad), tw = G.tailwind(grad);

  const load = (next: G.Grad) => { const s = withIds(next); setG({ kind: next.kind, angle: next.angle, circle: next.circle, x: next.x, y: next.y }); setStops(s); setActive(s[0].id); setCopied(''); };
  useEffect(() => { const fromLink = G.decode(location.hash); if (fromLink) load(fromLink); }, []);

  const set = (p: Partial<G.Grad>) => { setG(o => ({ ...o, ...p })); setCopied(''); };
  const setStop = (id: number, p: Partial<G.Stop>) => { setStops(o => o.map(s => (s.id === id ? { ...s, ...p } : s))); setCopied(''); };
  const remove = (id: number) => { setStops(o => { const n = o.filter(s => s.id !== id); if (active === id) setActive(n[0].id); return n; }); setCopied(''); };

  // Patti par jagah se % nikalo
  const posAt = (clientX: number) => { const b = bar.current!.getBoundingClientRect(); return clamp(((clientX - b.left) / b.width) * 100, 0, 100); };
  const addAt = (pos: number) => {
    if (stops.length >= MAX_STOPS) return;
    const s = { id: ids++, pos: Math.round(pos), color: G.colorAt(grad.stops, pos) };
    setStops(o => [...o, s]);
    setActive(s.id);
    setCopied('');
  };

  const angleFrom = (e: React.PointerEvent) => {
    const b = dial.current!.getBoundingClientRect();
    const deg = (Math.atan2(e.clientX - (b.left + b.width / 2), -(e.clientY - (b.top + b.height / 2))) * 180) / Math.PI;
    set({ angle: Math.round((deg + 360) % 360) });
  };

  const copy = (text: string, what: string) => navigator.clipboard?.writeText(text).then(() => setCopied(what), () => {});
  const file = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  const W = clamp(Math.round(Number(size.w)) || 0, 16, 8000), H = clamp(Math.round(Number(size.h)) || 0, 16, 8000);
  const png = () => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    G.paint(c.getContext('2d')!, grad, W, H);
    c.toBlob(b => b && file(b, `gradient-${W}x${H}.png`), 'image/png');
  };
  const svgText = G.svg(grad, W, H);
  const link = () => {
    const url = `${location.origin}${location.pathname}#${G.encode(grad)}`;
    history.replaceState(null, '', url);
    copy(url, 'link');
  };

  const barCss = `linear-gradient(90deg, ${G.sorted(grad.stops).map(s => `${s.color} ${s.pos}%`).join(', ')})`;

  return (
    <div className="tool-box ft gg">
      <div className="gg-preview" style={{ background: G.css(grad) }} role="img" aria-label="Gradient preview" />

      <div className="gg-controls">
        <div className="ft-seg" role="group" aria-label="Gradient type">
          {KINDS.map(([k, l]) => <button key={k} type="button" aria-pressed={g.kind === k} onClick={() => set({ kind: k })}>{l}</button>)}
        </div>

        {g.kind !== 'radial' && (
          <div className="gg-angle">
            <div ref={dial} className="gg-dial" role="presentation"
              onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); angleFrom(e); }}
              onPointerMove={e => { if (e.buttons) angleFrom(e); }}>
              <i style={{ transform: `rotate(${g.angle}deg)` }} />
            </div>
            <label className="gg-num"><span>{g.kind === 'linear' ? 'Angle' : 'Start'}</span>
              <input type="number" min={0} max={360} value={g.angle} aria-label={g.kind === 'linear' ? 'Angle in degrees' : 'Start angle in degrees'} onChange={e => { const v = Number(e.target.value); if (Number.isFinite(v)) set({ angle: clamp(v, 0, 360) }); }} />
              <span>°</span>
            </label>
            {g.kind === 'linear' && (
              <div className="gg-arrows" role="group" aria-label="Direction">
                {ARROWS.map(([a, s]) => <button key={a} type="button" className="chip" aria-label={`${a} degrees`} aria-pressed={g.angle === a} onClick={() => set({ angle: a })}>{s}</button>)}
              </div>
            )}
          </div>
        )}

        {g.kind !== 'linear' && (
          <div className="gg-center">
            {g.kind === 'radial' && (
              <div className="ft-seg" role="group" aria-label="Shape">
                <button type="button" aria-pressed={!g.circle} onClick={() => set({ circle: false })}>Ellipse</button>
                <button type="button" aria-pressed={g.circle} onClick={() => set({ circle: true })}>Circle</button>
              </div>
            )}
            <label className="gg-range"><span>Centre across: {Math.round(g.x)}%</span><input type="range" min={0} max={100} value={g.x} onChange={e => set({ x: Number(e.target.value) })} /></label>
            <label className="gg-range"><span>Centre down: {Math.round(g.y)}%</span><input type="range" min={0} max={100} value={g.y} onChange={e => set({ y: Number(e.target.value) })} /></label>
          </div>
        )}
      </div>

      <div className="gg-stops">
        <div className="gg-bar-head"><b>Colours</b><small>Click the bar to add a colour, drag the markers to move them.</small></div>
        <div ref={bar} className="gg-bar" style={{ background: barCss }}
          onPointerDown={e => { if (e.target === bar.current) addAt(posAt(e.clientX)); }}>
          {stops.map((s, i) => (
            <button key={s.id} type="button" className={`gg-handle${active === s.id ? ' on' : ''}`} style={{ left: `${s.pos}%`, background: s.color }}
              aria-label={`Colour ${i + 1} at ${Math.round(s.pos)}%`}
              onPointerDown={e => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); dragging.current = s.id; setActive(s.id); }}
              onPointerMove={e => { if (dragging.current === s.id) setStop(s.id, { pos: Math.round(posAt(e.clientX)) }); }}
              onPointerUp={() => { dragging.current = null; }}
              onKeyDown={e => { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { e.preventDefault(); setStop(s.id, { pos: clamp(s.pos + d * (e.shiftKey ? 10 : 1), 0, 100) }); } }} />
          ))}
        </div>
        <ol className="gg-list">
          {stops.map((s, i) => (
            <StopRow key={s.id} stop={s} n={i + 1} active={active === s.id} canRemove={stops.length > 2}
              onChange={p => setStop(s.id, p)} onRemove={() => remove(s.id)} onFocus={() => setActive(s.id)} />
          ))}
        </ol>
        <div className="chips gg-row">
          <button type="button" className="chip" disabled={stops.length >= MAX_STOPS} onClick={() => addAt(50)}>Add colour</button>
          <button type="button" className="chip" onClick={() => { setStops(o => o.map(s => ({ ...s, pos: 100 - s.pos }))); setCopied(''); }}>Reverse</button>
          <button type="button" className="chip" onClick={() => load(G.random())}>Random</button>
        </div>
      </div>

      <div className="result gg-out" role="status" aria-live="polite">
        <div className="gg-code">
          <div className="gg-code-head"><b>CSS</b><button type="button" className="chip ft-main" onClick={() => copy(code, 'css')}>{copied === 'css' ? 'Copied' : 'Copy CSS'}</button></div>
          <pre id="gg-css">{code}</pre>
        </div>
        <div className="gg-code">
          <div className="gg-code-head"><b>Tailwind CSS v4</b><button type="button" className="chip" onClick={() => copy(tw, 'tw')}>{copied === 'tw' ? 'Copied' : 'Copy classes'}</button></div>
          <pre id="gg-tw">{tw}</pre>
        </div>
      </div>

      <div className="gg-export">
        <label className="gg-num"><span>Width</span><input type="number" min={16} max={8000} value={size.w} aria-label="Image width in pixels" onChange={e => setSize(o => ({ ...o, w: e.target.value }))} /></label>
        <label className="gg-num"><span>Height</span><input type="number" min={16} max={8000} value={size.h} aria-label="Image height in pixels" onChange={e => setSize(o => ({ ...o, h: e.target.value }))} /></label>
        <div className="chips gg-row">
          <button type="button" className="chip ft-main" onClick={png}>Download PNG</button>
          <button type="button" className="chip" disabled={!svgText} title={svgText ? undefined : 'SVG has no conic gradients; use PNG'} onClick={() => svgText && file(new Blob([svgText], { type: 'image/svg+xml' }), `gradient-${W}x${H}.svg`)}>Download SVG</button>
          <button type="button" className="chip" onClick={link}>{copied === 'link' ? 'Link copied' : 'Copy link'}</button>
        </div>
        {!svgText && <small className="ft-muted">SVG has no conic gradients, so use PNG for this one.</small>}
      </div>

      <section className="gg-presets" aria-label="Presets">
        <h3>Presets</h3>
        <div className="gg-preset-list">
          {G.PRESETS.map(([name, p]) => (
            <button key={name} type="button" className="gg-preset" onClick={() => load(p)}>
              <i style={{ background: G.css(p) }} />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
