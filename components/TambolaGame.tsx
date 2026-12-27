'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { callOut, cryptoRng, makeStrip, makeTickets, type Ticket } from '@/lib/tambola';

type Tab = 'tickets' | 'caller';

function TicketView({ t, n, marks, toggle, title }: { t: Ticket; n: number; marks: Set<string>; toggle: (k: string) => void; title: string }) {
  return (
    <figure className="tb-ticket" aria-label={`Ticket ${n}`}>
      <figcaption>{title ? `${title} · ` : ''}Ticket {n}</figcaption>
      <table role="presentation"><tbody>{t.map((row, r) => <tr key={r}>{row.map((v, c) => {
        const k = `${n}-${r}-${c}`;
        return <td key={c} className={v === null ? 'blank' : marks.has(k) ? 'on' : ''} onClick={() => v !== null && toggle(k)}>{v ?? ''}</td>;
      })}</tr>)}</tbody></table>
    </figure>
  );
}

export function TambolaGame() {
  const [tab, setTab] = useState<Tab>('tickets');
  const [count, setCount] = useState(6);
  const [mode, setMode] = useState<'strip' | 'free'>('strip');
  const [title, setTitle] = useState('Kradexo Tambola');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [marks, setMarks] = useState<Set<string>>(new Set());
  const [called, setCalled] = useState<number[]>([]);
  const [voice, setVoice] = useState(true);
  const [lang, setLang] = useState('en-IN');
  const [auto, setAuto] = useState(0);
  const speaking = useRef(false);
  const left = useMemo(() => Array.from({ length: 90 }, (_, i) => i + 1).filter(n => !called.includes(n)), [called]);

  const make = () => {
    const r = cryptoRng;
    if (mode === 'strip') { const out: Ticket[] = []; for (let i = 0; i < Math.ceil(count / 6); i++) out.push(...makeStrip(r)); setTickets(out.slice(0, count)); }
    else setTickets(makeTickets(count, r));
    setMarks(new Set());
  };
  useEffect(make, []); // eslint-disable-line react-hooks/exhaustive-deps

  const say = (text: string) => {
    if (!voice || typeof speechSynthesis === 'undefined') return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 0.9;
    speaking.current = true; u.onend = () => (speaking.current = false);
    speechSynthesis.speak(u);
  };
  const next = () => {
    setCalled(c => {
      const rest = Array.from({ length: 90 }, (_, i) => i + 1).filter(n => !c.includes(n));
      if (!rest.length) return c;
      const n = rest[Math.floor(cryptoRng() * rest.length)];
      say(callOut(n));
      return [...c, n];
    });
  };
  useEffect(() => {
    if (!auto || left.length === 0) return;
    const id = setInterval(next, auto * 1000);
    return () => clearInterval(id);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const last = called[called.length - 1];

  return (
    <div className="tool-box tb">
      <div className="chips" role="group" aria-label="Tambola">
        <button type="button" className="chip" aria-pressed={tab === 'tickets'} onClick={() => setTab('tickets')}>Ticket generator</button>
        <button type="button" className="chip" aria-pressed={tab === 'caller'} onClick={() => setTab('caller')}>Number caller (1 to 90)</button>
      </div>

      {tab === 'tickets' && <>
        <div className="fields sm" style={{ marginTop: 14 }}>
          <label><span>How many tickets</span><input type="number" min={1} max={60} value={count} onChange={e => setCount(Math.min(60, Math.max(1, Number(e.target.value) || 1)))} /></label>
          <label><span>Kind</span><select value={mode} onChange={e => setMode(e.target.value as 'strip' | 'free')}><option value="strip">Strips of 6 (each strip uses 1 to 90 once)</option><option value="free">Separate tickets (no two the same)</option></select></label>
          <label><span>Heading on each ticket</span><input value={title} maxLength={40} onChange={e => setTitle(e.target.value)} /></label>
        </div>
        <div className="row"><button type="button" className="tap" onClick={make}>Make tickets</button><button type="button" className="btn2" onClick={() => window.print()}>Print tickets</button></div>
        <p className="hint">Tap a number to mark it. Every ticket has 15 numbers, 5 in each row, and the numbers in a column go up from top to bottom.{mode === 'strip' ? ' In a strip of 6, no number appears twice, so each number can be on only one of the six tickets.' : ''}</p>
        <div className="tb-print"><div className="tb-sheet">{tickets.map((t, i) => <TicketView key={i} t={t} n={i + 1} title={title} marks={marks} toggle={k => setMarks(m => { const x = new Set(m); if (x.has(k)) x.delete(k); else x.add(k); return x; })} />)}</div></div>
      </>}

      {tab === 'caller' && <>
        <div className="tb-call" aria-live="polite">
          <div className="tb-now">{last ?? '—'}</div>
          <p className="hint">{called.length ? `${called.length} called, ${left.length} left` : 'Press Next number to start. Each number is called once.'}</p>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button type="button" className="tap" disabled={left.length === 0} onClick={next}>Next number</button>
          <button type="button" className="btn2" onClick={() => { speechSynthesis?.cancel(); setCalled([]); setAuto(0); }}>New game</button>
          <button type="button" className="btn2" disabled={!called.length} onClick={() => setCalled(c => c.slice(0, -1))}>Undo last</button>
        </div>
        <div className="fields sm" style={{ marginTop: 12 }}>
          <label className="tick"><input type="checkbox" checked={voice} onChange={e => setVoice(e.target.checked)} /><span>Speak each number</span></label>
          <label><span>Voice language</span><select value={lang} onChange={e => setLang(e.target.value)}><option value="en-IN">English (India)</option><option value="en-GB">English (UK)</option><option value="hi-IN">Hindi</option></select></label>
          <label><span>Call automatically</span><select value={auto} onChange={e => setAuto(Number(e.target.value))}><option value={0}>Off (tap each time)</option><option value={4}>Every 4 seconds</option><option value={7}>Every 7 seconds</option><option value={10}>Every 10 seconds</option></select></label>
        </div>
        <div className="tb-board" role="group" aria-label="Called numbers">
          {Array.from({ length: 90 }, (_, i) => i + 1).map(n => <span key={n} className={called.includes(n) ? (n === last ? 'on now' : 'on') : ''}>{n}</span>)}
        </div>
        {called.length > 0 && <p className="hint">In order called: {called.join(', ')}</p>}
        {left.length === 0 && <p className="hint" role="status">All 90 numbers have been called. The game is over.</p>}
      </>}
    </div>
  );
}
