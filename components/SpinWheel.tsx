'use client';
import { useState } from 'react';
import { secureRandom } from '@/lib/tools/calc';

const COLOURS = ['#f59e0b', '#12b5d6', '#8b5cf6', '#10b981', '#ef4444', '#3b82f6'];

export function SpinWheel() {
  const [text, setText] = useState('Aman\nPriya\nRavi\nSana\nKabir\nMeena');
  const [turn, setTurn] = useState(0);
  const [winner, setWinner] = useState('');
  const [busy, setBusy] = useState(false);
  const names = text.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 40);
  const slice = 360 / Math.max(1, names.length);
  const point = (deg: number, r: number) => [100 + r * Math.sin((deg * Math.PI) / 180), 100 - r * Math.cos((deg * Math.PI) / 180)].map(v => v.toFixed(2)).join(' ');

  const spin = () => {
    if (names.length < 2 || busy) return;
    const pick = secureRandom(names.length);
    const stop = 360 - (pick + 0.5) * slice; // chune hue hisse ka beech upar
    const next = turn - (turn % 360) + 360 * 5 + stop;
    setWinner('');
    setBusy(true);
    setTurn(next);
    const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 3200;
    setTimeout(() => { setWinner(names[pick]); setBusy(false); }, wait);
  };

  return (
    <div className="tool-box wheel">
      <div className="wheel-face">
        <span className="pointer" aria-hidden="true" />
        <svg viewBox="0 0 200 200" style={{ transform: `rotate(${turn}deg)` }} aria-hidden="true">
          {names.length < 2 ? <circle cx="100" cy="100" r="98" fill="#94a3b8" /> : names.map((name, i) => (
            <g key={i}>
              <path d={`M100 100 L${point(i * slice, 98)} A98 98 0 ${slice > 180 ? 1 : 0} 1 ${point((i + 1) * slice, 98)} Z`} fill={COLOURS[(i === names.length - 1 && i % COLOURS.length === 0 ? i + 1 : i) % COLOURS.length]} />
              <text transform={`rotate(${(i + 0.5) * slice - 90} 100 100)`} x="190" y="103" textAnchor="end" fontSize="9" fontWeight="700" fill="#0f172a">{name.slice(0, 14)}</text>
            </g>
          ))}
        </svg>
      </div>
      <button type="button" className="tap" onClick={spin} disabled={busy || names.length < 2}>Spin</button>
      <div className="result" role="status" aria-live="polite">
        <p className="big">{winner || <small>{names.length < 2 ? 'Add at least two choices.' : busy ? 'Spinning…' : 'Press Spin to pick one.'}</small>}</p>
      </div>
      <label className="fields wide"><span>Choices, one per line</span><textarea rows={6} value={text} onChange={e => setText(e.target.value)} /></label>
    </div>
  );
}
