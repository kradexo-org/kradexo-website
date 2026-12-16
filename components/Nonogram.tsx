'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import { PUZZLES, clue, columns } from '@/lib/nonogram';

type Mark = '.' | '#' | 'x';
const blank = (n: number): Mark[] => Array(n * n).fill('.');

export function Nonogram() {
  const [index, setIndex] = useState(0);
  const puzzle = PUZZLES[index];
  const size = puzzle.rows.length;
  const [cells, setCells] = useState<Mark[]>(() => blank(size));
  const [crossing, setCrossing] = useState(false);

  const [shared, setShared] = useState(false);
  // Share kiya hua link usi puzzle par khulta hai (?p=3)
  useEffect(() => {
    const n = Number(new URLSearchParams(location.search).get('p')) - 1;
    if (PUZZLES[n]) { setIndex(n); setCells(blank(PUZZLES[n].rows.length)); }
  }, []);
  const share = () => {
    const url = `${location.origin}${location.pathname}?p=${index + 1}`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) return void navigator.share({ title: 'Nonogram', url }).catch(() => {});
    navigator.clipboard?.writeText(url).then(() => { setShared(true); setTimeout(() => setShared(false), 1800); }, () => {});
  };

  const lines = puzzle.rows.map((_, r) => cells.slice(r * size, r * size + size).join(''));
  const rowClues = puzzle.rows.map(r => clue(r));
  const colClues = columns(puzzle.rows).map(c => clue(c));
  const rowDone = lines.map((l, r) => clue(l).join() === rowClues[r].join());
  const colDone = columns(lines).map((l, c) => clue(l).join() === colClues[c].join());
  const solved = rowDone.every(Boolean) && colDone.every(Boolean);

  const open = (i: number) => {
    setIndex(i);
    setCells(blank(PUZZLES[i].rows.length));
  };
  const mark = (i: number, cross: boolean) => {
    if (solved) return;
    const to: Mark = cross ? 'x' : '#';
    setCells(cells.map((v, n) => (n === i ? (v === to ? '.' : to) : v)));
  };

  return (
    <div className="nono">
      <div className="nono-tools" role="toolbar" aria-label="Nonogram">
        <select aria-label="Puzzle" value={index} onChange={e => open(Number(e.target.value))}>
          {PUZZLES.map((p, i) => <option key={p.name} value={i}>{`Puzzle ${i + 1} · ${p.rows.length}×${p.rows.length}`}</option>)}
        </select>
        <button type="button" className="chip" aria-pressed={!crossing} onClick={() => setCrossing(false)}>■<span> Fill</span></button>
        <button type="button" className="chip" aria-pressed={crossing} onClick={() => setCrossing(true)}>✕<span> Cross out</span></button>
        <button type="button" className="chip nono-end" aria-label="Start again" onClick={() => setCells(blank(size))}>↺<span> Start again</span></button>
        <button type="button" className="chip" aria-label="Share" onClick={share}>{shared ? '✓' : '↗'}<span>{shared ? ' Link copied' : ' Share'}</span></button>
        <button type="button" className="chip" aria-label="Install app" data-install>⤓<span> Install</span></button>
      </div>
      <div className="nono-board" style={{ '--n': size } as CSSProperties}>
        <span />
        <div className="nono-cols">
          {colClues.map((c, i) => <span key={i} className={colDone[i] ? 'done' : ''}>{(c.length ? c : [0]).map((v, k) => <b key={k}>{v}</b>)}</span>)}
        </div>
        <div className="nono-rows">
          {rowClues.map((c, i) => <span key={i} className={rowDone[i] ? 'done' : ''}>{(c.length ? c : [0]).join(' ')}</span>)}
        </div>
        <div className={solved ? 'nono-grid solved' : 'nono-grid'}>
          {cells.map((v, i) => (
            <button key={i} type="button" data-mark={v}
              aria-label={`Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}: ${v === '#' ? 'filled' : v === 'x' ? 'crossed out' : 'empty'}`}
              onClick={() => mark(i, crossing)} onContextMenu={e => { e.preventDefault(); mark(i, true); }}>
              {v === 'x' ? '✕' : ''}
            </button>
          ))}
        </div>
      </div>
      <p className="nono-status" role="status">
        {solved ? `Solved! It is a picture of: ${puzzle.name}.` : 'Fill the squares until every number matches.'}
        {solved && index + 1 < PUZZLES.length && <button type="button" className="chip" onClick={() => open(index + 1)}>Next puzzle →</button>}
      </p>
    </div>
  );
}
