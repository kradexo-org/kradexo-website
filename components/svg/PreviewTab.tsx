'use client';
import { useEffect, useRef } from 'react';
import * as S from '@/lib/svg';
import { update, useWorkspace, type Bg } from './store';
import { useSvgUrl, type Svg } from './useSvg';
import { Empty, Warnings } from './SvgWorkspace';

const ZOOMS = [0.25, 0.5, 1, 2, 4, 8];
export const bgStyle = (bg: Bg, colour: string): React.CSSProperties =>
  bg === 'checker' ? {} : { background: bg === 'white' ? '#fff' : bg === 'black' ? '#000' : colour };

export function BgPicker({ bg, colour, onChange }: { bg: Bg; colour: string; onChange: (bg: Bg, colour: string) => void }) {
  return (
    <div className="svg-bg" role="group" aria-label="Background">
      {(['checker', 'white', 'black'] as const).map(b => (
        <button key={b} type="button" className={`svg-swatch svg-swatch-${b}`} aria-pressed={bg === b} aria-label={b === 'checker' ? 'Checkerboard background' : `${b[0].toUpperCase()}${b.slice(1)} background`} title={b === 'checker' ? 'Checkerboard' : b} onClick={() => onChange(b, colour)} />
      ))}
      <label className="svg-swatch svg-swatch-custom" data-on={bg === 'custom' || undefined} title="Any colour" style={{ background: colour }}>
        <input type="color" aria-label="Background colour" value={colour} onChange={e => onChange('custom', e.target.value)} onClick={() => onChange('custom', colour)} />
      </label>
    </div>
  );
}

export function PreviewTab({ svg }: { svg: Svg }) {
  const { preview: p } = useWorkspace();
  const url = useSvgUrl(svg.parsed.ok ? svg.full : null);
  const stage = useRef<HTMLDivElement>(null);
  const stepRef = useRef<(dir: 1 | -1) => void>(() => {});
  // Ctrl/⌘ + wheel zooms; needs a non-passive listener to stop the page from zooming
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); stepRef.current(e.deltaY < 0 ? 1 : -1); } };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [url]);
  if (!svg.parsed.ok || !svg.info) return <Empty svg={svg} />;
  const i = svg.info;
  const set = (change: Partial<typeof p>) => update(s => ({ preview: { ...s.preview, ...change } }));
  const zoom = p.zoom;
  const step = (dir: 1 | -1) => {
    const now = zoom === 'fit' ? 1 : zoom;
    const next = dir > 0 ? ZOOMS.find(z => z > now) : [...ZOOMS].reverse().find(z => z < now);
    if (next) set({ zoom: next });
  };
  stepRef.current = step;
  const c = i.counts;

  return (
    <div className="svg-panel">
      <div className="svg-controls">
        <BgPicker bg={p.bg} colour={p.colour} onChange={(bg, colour) => set({ bg, colour })} />
        <div className="svg-zoom" role="group" aria-label="Zoom">
          <button type="button" className="chip" aria-label="Zoom out" disabled={zoom !== 'fit' && zoom <= ZOOMS[0]} onClick={() => step(-1)}>−</button>
          <button type="button" className="chip" aria-pressed={zoom === 'fit'} onClick={() => set({ zoom: 'fit' })}>Fit</button>
          <button type="button" className="chip" aria-pressed={zoom === 1} onClick={() => set({ zoom: 1 })}>100%</button>
          <button type="button" className="chip" aria-label="Zoom in" disabled={zoom !== 'fit' && zoom >= ZOOMS[ZOOMS.length - 1]} onClick={() => step(1)}>+</button>
          {zoom !== 'fit' && zoom !== 1 && <span className="ft-muted">{zoom * 100}%</span>}
        </div>
      </div>
      <div ref={stage} className="svg-stage" data-bg={p.bg} style={bgStyle(p.bg, p.colour)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="Preview of your SVG" data-fit={zoom === 'fit' || undefined}
          style={zoom === 'fit' ? undefined : { width: i.width * zoom, height: i.height * zoom }} />
      </div>
      <Warnings svg={svg} where="in the preview" />
      <div className="result svg-result">
        <dl>
          <div><dt>Size</dt><dd>{i.width} × {i.height} px</dd></div>
          <div><dt>viewBox</dt><dd>{i.viewBox || 'none'}</dd></div>
          <div><dt>File size</dt><dd>{S.bytes(i.bytes)}</dd></div>
          <div><dt>Elements</dt><dd>{[c.paths && `${c.paths} path${c.paths === 1 ? '' : 's'}`, c.shapes && `${c.shapes} shape${c.shapes === 1 ? '' : 's'}`, c.text && `${c.text} text`, c.images && `${c.images} image${c.images === 1 ? '' : 's'}`, c.groups && `${c.groups} group${c.groups === 1 ? '' : 's'}`].filter(Boolean).join(' · ') || `${c.total}`}</dd></div>
        </dl>
      </div>
    </div>
  );
}
