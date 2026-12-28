'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as S from '@/lib/svg';
import { update, useWorkspace } from './store';
import { saveFile, useCopy, type Svg } from './useSvg';
import { Empty, Warnings } from './SvgWorkspace';

const SCALES = [0.5, 1, 2, 4, 8];
const LABEL: Record<S.Format, string> = { png: 'PNG', jpeg: 'JPEG', webp: 'WebP' };
type Out = { blob: Blob; url: string; w: number; h: number; for: string };

export function PngTab({ svg }: { svg: Svg }) {
  const { png: o, name } = useWorkspace();
  const [out, setOut] = useState<Out | null>(null);
  const [error, setError] = useState('');
  const [copied, copy] = useCopy();
  const last = useRef('');
  const i = svg.info;
  const ratio = i ? i.height / i.width : 1;
  // The size: the scale, or a width the person typed (height follows the shape)
  const w = i ? Math.max(1, Math.round(o.width ?? i.width * o.scale)) : 0;
  const h = Math.max(1, Math.round(w * ratio));
  const background = o.format === 'jpeg' || !o.transparent ? o.colour : null;
  const key = `${svg.full}|${w}|${h}|${o.format}|${background}`;

  useEffect(() => {
    if (!svg.parsed.ok || svg.embedding) return;
    let live = true;
    const t = setTimeout(() => {
      S.rasterize(svg.full, w, h, o.format, background)
        .then(blob => { if (!live) return; if (last.current) URL.revokeObjectURL(last.current); const url = URL.createObjectURL(blob); last.current = url; setError(''); setOut({ blob, url, w, h, for: key }); })
        .catch((e: Error) => { if (live) setError(e.message); });
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [key, svg.parsed.ok, svg.embedding]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (last.current) URL.revokeObjectURL(last.current); }, []);

  // What a browser shows: the SVG in a sandboxed frame (no scripts), outside links and all
  const frame = useMemo(() => (svg.parsed.ok && i ? `<!doctype html><meta charset="utf-8"><meta name="color-scheme" content="light dark"><style>:root{color-scheme:light dark;background:transparent}html,body{margin:0;height:100%}body{display:grid;place-items:center}svg{max-width:100%;max-height:100%;height:auto}</style>${S.sized(new XMLSerializer().serializeToString(svg.parsed.svg), i.width, i.height)}` : ''), [svg.parsed, i]);

  if (!svg.parsed.ok || !i) return <Empty svg={svg} />;
  const set = (change: Partial<typeof o>) => update(s => ({ png: { ...s.png, ...change } }));
  const file = `${S.stem(name)}.${S.EXT[o.format]}`;
  const fresh = out?.for === key;

  const copyImage = async () => {
    if (!out) return;
    // Clipboards take PNG; other formats are copied as PNG
    const blob = o.format === 'png' ? out.blob : await S.rasterize(svg.full, w, h, 'png', background).catch(() => null);
    if (blob) copy(blob, 'image');
  };

  return (
    <div className="svg-panel">
      <div className="svg-settings">
        <label className="ft-wide"><span>Format</span>
          <select aria-label="Format" value={o.format} onChange={e => set({ format: e.target.value as S.Format })}>
            {(Object.keys(LABEL) as S.Format[]).map(f => <option key={f} value={f}>{LABEL[f]}</option>)}
          </select>
        </label>
        <div className="ft-wide"><span>Scale</span>
          <div className="svg-scales" role="group" aria-label="Scale">
            {SCALES.map(s => <button key={s} type="button" className="chip" aria-pressed={o.width == null && o.scale === s} onClick={() => set({ scale: s, width: null })}>{s}x</button>)}
          </div>
        </div>
        <div className="svg-size">
          <label className="ft-wide"><span>Width</span>
            <input type="number" inputMode="numeric" aria-label="Width in pixels" min={1} max={S.MAX_SIDE} value={w}
              onChange={e => { const v = Math.round(+e.target.value); if (v > 0) set({ width: Math.min(v, S.MAX_SIDE) }); }} />
          </label>
          <span aria-hidden="true">×</span>
          <label className="ft-wide"><span>Height</span>
            <input type="number" inputMode="numeric" aria-label="Height in pixels" min={1} max={S.MAX_SIDE} value={h}
              onChange={e => { const v = Math.round(+e.target.value); if (v > 0) set({ width: Math.min(Math.max(1, Math.round(v / ratio)), S.MAX_SIDE) }); }} />
          </label>
        </div>
        <div className="ft-wide"><span>Background</span>
          <div className="svg-bgrow">
            <div className="ft-seg" role="group" aria-label="Background">
              <button type="button" aria-pressed={o.format !== 'jpeg' && o.transparent} disabled={o.format === 'jpeg'} onClick={() => set({ transparent: true })}>Transparent</button>
              <button type="button" aria-pressed={o.format === 'jpeg' || !o.transparent} onClick={() => set({ transparent: false })}>Colour</button>
            </div>
            {background && <input type="color" className="svg-colour" aria-label="Background colour" value={o.colour} onChange={e => set({ colour: e.target.value, transparent: false })} />}
          </div>
        </div>
      </div>
      {o.format === 'jpeg' && <p className="ft-muted svg-note">JPEG has no transparency, so the background is filled with the colour.</p>}

      <div className="svg-compare">
        <figure>
          <figcaption>Your SVG in a browser</figcaption>
          <iframe title="Your SVG as a browser shows it" sandbox="" srcDoc={frame} className="svg-frame" />
        </figure>
        <figure>
          <figcaption>Your {LABEL[o.format]}</figcaption>
          <div className="svg-frame svg-png" data-busy={!fresh || undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {out && <img src={out.url} alt={`The ${LABEL[o.format]} you will download`} />}
          </div>
        </figure>
      </div>

      <Warnings svg={svg} where={`in the ${LABEL[o.format]}`} />
      <div className="result svg-result" aria-live="polite">
        {error ? <p className="hint ft-error">{error}</p> : (
          <>
            <dl>
              <div><dt>Image</dt><dd>{w.toLocaleString('en-IN')} × {h.toLocaleString('en-IN')} px</dd></div>
              <div><dt>File size</dt><dd>{out && fresh ? S.bytes(out.blob.size) : 'Drawing…'}</dd></div>
            </dl>
            <div className="chips">
              <button type="button" className="chip ft-main" disabled={!fresh} onClick={() => out && saveFile(out.blob, file)}>Download {LABEL[o.format]}</button>
              <button type="button" className="chip" disabled={!fresh} onClick={copyImage}>{copied === 'image' ? 'Copied ✓' : copied === '!image' ? 'Copy not allowed' : 'Copy image'}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
