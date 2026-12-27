'use client';
import { useEffect, useRef, useState } from 'react';
import { BOLLYWOOD } from '@/lib/charades';

type Level = 'easy' | 'medium' | 'hard' | 'mixed';
const LV: Record<Level, number[]> = { easy: [1], medium: [2], hard: [3], mixed: [1, 2, 3] };
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

export function CharadesGame() {
  const [level, setLevel] = useState<Level>('mixed');
  const [secs, setSecs] = useState(60);
  const [names, setNames] = useState(['Team A', 'Team B']);
  const [own, setOwn] = useState('');
  const [onlyOwn, setOnlyOwn] = useState(false);
  const [score, setScore] = useState([0, 0]);
  const [turn, setTurn] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [cur, setCur] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [passes, setPasses] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const ownList = own.split('\n').map(s => s.trim()).filter(Boolean);
  const pool = () => {
    const base = onlyOwn && ownList.length ? [] : BOLLYWOOD.filter(([, l]) => LV[level].includes(l)).map(([t]) => t);
    const all = [...base, ...ownList];
    const seen = new Set(used.map(norm)), uniq = new Map<string, string>();
    for (const t of all) if (!seen.has(norm(t)) && !uniq.has(norm(t))) uniq.set(norm(t), t);
    return [...uniq.values()];
  };
  const remaining = pool().length;

  const pick = (usedNow: string[]) => {
    const seen = new Set(usedNow.map(norm));
    const base = onlyOwn && ownList.length ? [] : BOLLYWOOD.filter(([, l]) => LV[level].includes(l)).map(([t]) => t);
    const left2 = [...new Set([...base, ...ownList])].filter(t => !seen.has(norm(t)));
    if (!left2.length) return null;
    const a = new Uint32Array(1); crypto.getRandomValues(a);
    return left2[a[0] % left2.length];
  };

  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; setRunning(false); };
  useEffect(() => stop, []);
  const startRound = () => {
    const t = pick(used);
    if (!t) { setCur(null); return; }
    setUsed(u => [...u, t]); setCur(t); setShown(false); setPasses(0);
    setLeft(secs); setRunning(true);
    timer.current = setInterval(() => setLeft(l => { if (l <= 1) { stop(); return 0; } return l - 1; }), 1000);
  };
  const nextTitle = (gain: number) => {
    if (gain) setScore(s => s.map((v, i) => (i === turn ? v + gain : v)));
    const t = pick(used);
    if (!t) { stop(); setCur(null); return; }
    setUsed(u => [...u, t]); setCur(t); setShown(false);
  };
  const pass = () => { setPasses(p => p + 1); nextTitle(0); };
  const endTurn = () => { stop(); setCur(null); setTurn(t => 1 - t); setLeft(0); };
  const reset = () => { stop(); setScore([0, 0]); setTurn(0); setUsed([]); setCur(null); setLeft(0); };
  const timeUp = running === false && left === 0 && cur !== null;

  return (
    <div className="tool-box">
      <div className="fields sm">
        <label><span>Level</span><select value={level} onChange={e => setLevel(e.target.value as Level)}><option value="mixed">Mixed</option><option value="easy">Easy (well-known films)</option><option value="medium">Medium</option><option value="hard">Hard (long or tricky titles)</option></select></label>
        <label><span>Time per turn</span><select value={secs} onChange={e => setSecs(Number(e.target.value))}>{[30, 45, 60, 90, 120].map(s => <option key={s} value={s}>{s} seconds</option>)}</select></label>
        <label><span>Team 1 name</span><input value={names[0]} maxLength={20} onChange={e => setNames([e.target.value, names[1]])} /></label>
        <label><span>Team 2 name</span><input value={names[1]} maxLength={20} onChange={e => setNames([names[0], e.target.value])} /></label>
      </div>
      <div className="cg-score" role="group" aria-label="Score">
        {[0, 1].map(i => <div key={i} className={turn === i ? 'on' : ''}><b>{score[i]}</b><span>{names[i] || `Team ${i + 1}`}{turn === i ? ' (acting)' : ''}</span></div>)}
      </div>
      <div className="cg-card" aria-live="polite">
        {!cur && !running && <p className="hint">{remaining === 0 ? 'All titles have been used. Reset the game, or add your own.' : `${names[turn] || `Team ${turn + 1}`}: one player acts. Press Start, then show the title to the actor only.`}</p>}
        {cur && (
          <>
            <div className={`cg-time ${left <= 10 ? 'low' : ''}`}>{left}s</div>
            {shown ? <div className="cg-title">{cur}</div> : <button type="button" className="tap" onClick={() => setShown(true)} disabled={!running}>Tap to show the title (actor only)</button>}
          </>
        )}
        {timeUp && <p className="hint" role="status"><b>Time is up.</b> The last title was &quot;{cur}&quot;.</p>}
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        {!running && <button type="button" className="tap" disabled={remaining === 0} onClick={() => { if (timeUp) endTurn(); startRound(); }}>{timeUp ? `Next: ${names[1 - turn] || 'other team'}` : 'Start turn'}</button>}
        {running && <>
          <button type="button" className="tap" onClick={() => nextTitle(1)}>Guessed (+1)</button>
          <button type="button" className="btn2" onClick={pass}>Pass</button>
          <button type="button" className="btn2" onClick={() => { endTurn(); }}>End turn</button>
        </>}
        <button type="button" className="btn2" onClick={reset}>New game</button>
      </div>
      <p className="hint">{used.length} title{used.length === 1 ? '' : 's'} used, {remaining} left. A title never comes up twice in one game.{passes ? ` Passes this turn: ${passes}.` : ''}</p>
      <details style={{ marginTop: 10 }}><summary>Add your own list</summary>
        <label className="fields wide"><span>One title per line (films, songs, TV shows, anything)</span><textarea rows={5} value={own} onChange={e => setOwn(e.target.value)} placeholder={'Title one\nTitle two'} /></label>
        <label className="fields tick" style={{ marginTop: 6 }}><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={onlyOwn} onChange={e => setOnlyOwn(e.target.checked)} /> Use only my list</span></label>
        <p className="hint">{ownList.length} of your titles added.</p>
      </details>
    </div>
  );
}
