'use client';
import { useMemo, useState } from 'react';
import { BIGHA, inNumber } from '@/lib/tools/calc';
import { SQM_PER_ACRE, SQM_PER_GAJ, SQM_PER_SQFT, UNITS, heron, quadrilateral, triangleProblem, type Pt } from '@/lib/plot';

const STATES: [string, string][] = [['punjab', 'Punjab (3,025 sq yd)'], ['assam', 'Assam (about 1,339 sq m)'], ['bengal', 'West Bengal (14,400 sq ft)'], ['custom', 'Other area: enter your own size']];
const num = (s: string) => { const v = Number(s.replace(',', '.')); return Number.isFinite(v) && v > 0 ? v : 0; };

function Drawing({ shapes, labels }: { shapes: Pt[][]; labels?: string[][] }) {
  // one drawing per shape, each fitted to its own box
  return (
    <div className="pa-draw">
      {shapes.map((pts, k) => {
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
        const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
        const w = maxX - minX || 1, h = maxY - minY || 1, pad = Math.max(w, h) * 0.12;
        const P = pts.map(([x, y]) => `${(x - minX + pad).toFixed(2)},${(maxY - y + pad).toFixed(2)}`);
        const fs = Math.max(w, h) * 0.06;
        return (
          <svg key={k} viewBox={`0 0 ${w + 2 * pad} ${h + 2 * pad}`} role="img" aria-label="Drawing of the plot, to scale">
            <polygon points={P.join(' ')} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={Math.max(w, h) * 0.01} strokeLinejoin="round" />
            {pts.map((_, i) => { const [x, y] = P[i].split(',').map(Number); return <text key={i} x={x} y={y} fontSize={fs} fontWeight={700} fill="currentColor" dx={fs * 0.4} dy={-fs * 0.4}>{(labels?.[k]?.[i]) ?? 'ABCD'[i]}</text>; })}
          </svg>
        );
      })}
    </div>
  );
}

export function PlotArea() {
  const [mode, setMode] = useState<'quad' | 'tri'>('quad');
  const [unit, setUnit] = useState('ft');
  const [q, setQ] = useState({ a: '40', b: '30', c: '35', d: '28', p: '45' });
  const [same, setSame] = useState(false);
  const [tris, setTris] = useState([{ a: '30', b: '40', c: '50' }]);
  const [state, setState] = useState('punjab');
  const [own, setOwn] = useState('3025');

  const m = UNITS[unit].m;
  const result = useMemo(() => {
    if (mode === 'quad') {
      const v = ['a', 'b', 'c', 'd', 'p'].map(k => num(q[k as keyof typeof q]));
      if (v.some(x => !x)) return { error: 'Enter the four sides and the diagonal.' };
      const r = quadrilateral(v[0], v[1], v[2], v[3], v[4], same);
      if (typeof r === 'string') return { error: r };
      return { area: r.area, shapes: [r.points], note: r };
    }
    const shapes: Pt[][] = [], labels: string[][] = []; let total = 0;
    for (const [i, t] of tris.entries()) {
      const [a, b, c] = [num(t.a), num(t.b), num(t.c)];
      const e = triangleProblem(a, b, c);
      if (e) return { error: `Triangle ${i + 1}: ${e}` };
      total += heron(a, b, c);
      const x = (a * a + c * c - b * b) / (2 * c), y = Math.sqrt(Math.max(0, a * a - x * x));
      shapes.push([[0, 0], [x, y], [c, 0]]); labels.push(['A', 'B', 'C']);
    }
    return { area: total, shapes, labels };
  }, [mode, q, same, tris]);

  const sqm = 'area' in result && result.area !== undefined ? result.area * m * m : 0;
  const bighaM2 = state === 'custom' ? num(own) * SQM_PER_GAJ : BIGHA[state as keyof typeof BIGHA];
  const rows: [string, string][] = sqm ? [
    ['Square feet', inNumber(sqm / SQM_PER_SQFT, 2)], ['Square metres', inNumber(sqm, 2)], ['Gaj (square yards)', inNumber(sqm / SQM_PER_GAJ, 2)],
    ['Acre', inNumber(sqm / SQM_PER_ACRE, 4)], ['Hectare', inNumber(sqm / 10000, 4)], [`Bigha (${state === 'custom' ? 'your size' : STATES.find(s => s[0] === state)![1].split(' (')[0]})`, bighaM2 ? inNumber(sqm / bighaM2, 3) : 'enter a size'],
  ] : [];

  const field = (k: keyof typeof q, label: string) => <label><span>{label}</span><input inputMode="decimal" value={q[k]} onChange={e => setQ({ ...q, [k]: e.target.value.replace(/[^\d.,]/g, '') })} /></label>;

  return (
    <div className="tool-box">
      <div className="chips" role="group" aria-label="Method">
        <button type="button" className="chip" aria-pressed={mode === 'quad'} onClick={() => setMode('quad')}>Four sides and one diagonal</button>
        <button type="button" className="chip" aria-pressed={mode === 'tri'} onClick={() => setMode('tri')}>Split into triangles</button>
      </div>
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Measured in</span><select value={unit} onChange={e => setUnit(e.target.value)}>{Object.entries(UNITS).map(([k, u]) => <option key={k} value={k}>{u.name}</option>)}</select></label>
      </div>
      {mode === 'quad' ? <>
        <p className="hint">Go round the plot and measure the four sides in order: AB, BC, CD, DA. Then measure the diagonal AC, from corner A to the opposite corner C. <b>Four sides alone do not fix the area</b>: the same four sides can make a flat, narrow plot or a fat one. The diagonal fixes the shape.</p>
        <div className="fields sm">{field('a', 'Side AB')}{field('b', 'Side BC')}{field('c', 'Side CD')}{field('d', 'Side DA')}{field('p', 'Diagonal AC')}</div>
        <label className="fields wide"><span className="tick" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={same} onChange={e => setSame(e.target.checked)} /> The plot is dented inward at corner B or D (corners B and D are on the same side of the diagonal)</span></label>
      </> : <>
        <p className="hint">Divide the plot into triangles by measuring from one corner, and enter the three sides of each triangle. The areas are added up.</p>
        {tris.map((t, i) => (
          <div key={i} className="fields sm" style={{ alignItems: 'end', marginTop: 8 }}>
            {(['a', 'b', 'c'] as const).map(k => <label key={k}><span>Triangle {i + 1}, side {k.toUpperCase()}</span><input inputMode="decimal" value={t[k]} onChange={e => setTris(tris.map((x, j) => (j === i ? { ...x, [k]: e.target.value.replace(/[^\d.,]/g, '') } : x)))} /></label>)}
            {tris.length > 1 && <button type="button" className="chip" onClick={() => setTris(tris.filter((_, j) => j !== i))}>Remove</button>}
          </div>
        ))}
        {tris.length < 12 && <button type="button" className="chip" onClick={() => setTris([...tris, { a: '', b: '', c: '' }])}>Add a triangle</button>}
      </>}

      <div className="result" role="status" aria-live="polite">
        {'error' in result && result.error && <p className="hint err" role="alert">{result.error}</p>}
        {rows.length > 0 && <>
          {'shapes' in result && result.shapes && <Drawing shapes={result.shapes} labels={'labels' in result ? result.labels : undefined} />}
          <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {mode === 'quad' && 'note' in result && result.note && result.note.max > 0 && <p className="hint">With these four sides the plot could be at most {inNumber(result.note.max * m * m / SQM_PER_SQFT, 0)} sq ft. Yours is {inNumber(sqm / SQM_PER_SQFT, 0)} sq ft because of the diagonal you measured.</p>}
        </>}
      </div>
      <div className="fields sm">
        <label><span>Bigha size</span><select value={state} onChange={e => setState(e.target.value)}>{STATES.map(s => <option key={s[0]} value={s[0]}>{s[1]}</option>)}</select></label>
        {state === 'custom' && <label><span>Gaj (sq yd) in 1 bigha</span><input inputMode="decimal" value={own} onChange={e => setOwn(e.target.value.replace(/[^\d.]/g, ''))} /></label>}
      </div>
      <p className="hint">A bigha is not the same everywhere: ask the patwari or check your land record for the local size. This page is for planning and understanding. It is not for a sale deed, and it is not a survey.</p>
    </div>
  );
}
