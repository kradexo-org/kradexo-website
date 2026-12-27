'use client';
import { useEffect, useRef, useState } from 'react';
import { FIRST_RATIO, KEYS, Tanpura, saFreq, strings, type First } from '@/lib/tanpura';

type Wake = { release: () => Promise<void> };
export function OnlineTanpura() {
  const [key, setKey] = useState(0);
  const [first, setFirst] = useState<First>('Pa');
  const [spm, setSpm] = useState(52);
  const [cents, setCents] = useState(0);
  const [vol, setVol] = useState(0.7);
  const [on, setOn] = useState(false);
  const [awake, setAwake] = useState(true);
  const [msg, setMsg] = useState('');
  const t = useRef<Tanpura | null>(null);
  const wake = useRef<Wake | null>(null);
  t.current ??= typeof window === 'undefined' ? null : new Tanpura({ key, first, spm, cents, volume: vol });

  useEffect(() => { t.current?.set({ key, first, spm, cents, volume: vol }); }, [key, first, spm, cents, vol]);
  useEffect(() => () => { t.current?.stop(); wake.current?.release(); }, []);

  const start = async () => {
    try {
      setMsg('');
      await t.current!.start();
      setOn(true);
      if (awake && 'wakeLock' in navigator) { try { wake.current = await (navigator as unknown as { wakeLock: { request: (k: string) => Promise<Wake> } }).wakeLock.request('screen'); } catch { /* the screen may sleep; the sound keeps going */ } }
      if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: `Tanpura in ${KEYS[key]}`, artist: 'Kradexo' });
    } catch { setMsg('Sound could not be started in this browser. Check that the device is not muted.'); }
  };
  const stop = async () => { await t.current?.stop(); await wake.current?.release(); wake.current = null; setOn(false); t.current = new Tanpura({ key, first, spm, cents, volume: vol }); };
  const f = strings({ key, first });

  return (
    <div className="tool-box">
      <div className="row" style={{ justifyContent: 'center' }}>
        {!on ? <button type="button" className="tap" onClick={start}>Play tanpura</button> : <button type="button" className="tap" onClick={stop}>Stop</button>}
      </div>
      <p className="hint" role="status" style={{ textAlign: 'center' }}>{on ? `Playing in ${KEYS[key]} (Sa ${saFreq(key).toFixed(1)} Hz${cents ? `, ${cents > 0 ? '+' : ''}${cents} cents` : ''}).` : 'Press Play to start. Sound starts only after you press it.'}</p>
      {msg && <p className="hint err" role="alert">{msg}</p>}
      <fieldset style={{ border: 0, padding: 0, margin: '10px 0' }}><legend className="hint">Sa (key)</legend>
        <div className="chips" role="group" aria-label="Choose the key">{KEYS.map((k, i) => <button key={k} type="button" className="chip" aria-pressed={key === i} onClick={() => setKey(i)}>{k}</button>)}</div>
      </fieldset>
      <div className="fields sm">
        <label><span>First string</span><select value={first} onChange={e => setFirst(e.target.value as First)}><option value="Pa">Pa (most ragas)</option><option value="Ma">Ma (ragas without Pa)</option><option value="Ni">Ni (ragas such as Marwa)</option></select></label>
        <label><span>Speed: {spm} strokes a minute</span><input type="range" min={30} max={90} value={spm} onChange={e => setSpm(Number(e.target.value))} /></label>
        <label><span>Fine pitch: {cents > 0 ? '+' : ''}{cents} cents</span><input type="range" min={-50} max={50} value={cents} onChange={e => setCents(Number(e.target.value))} /></label>
        <label><span>Volume: {Math.round(vol * 100)}%</span><input type="range" min={0} max={1} step={0.05} value={vol} onChange={e => setVol(Number(e.target.value))} /></label>
        <label className="tick"><input type="checkbox" checked={awake} onChange={e => setAwake(e.target.checked)} /><span>Keep the screen awake while playing</span></label>
      </div>
      <p className="hint">Strings: {first} {f[0].toFixed(1)} Hz ({(FIRST_RATIO[first] * 100).toFixed(0)}% of Sa), Sa {f[1].toFixed(1)} Hz, Sa {f[2].toFixed(1)} Hz, low Sa {f[3].toFixed(1)} Hz. Concert pitch A = 440 Hz; use fine pitch to match a harmonium or another instrument. The sound is made in your browser; nothing is downloaded.</p>
    </div>
  );
}
