'use client';
import { useEffect, useState } from 'react';

const KEY = 'kx-jaap';

export function JaapCounter() {
  const [count, setCount] = useState(0);
  const [buzz, setBuzz] = useState(true);
  const [sound, setSound] = useState(false);
  const [malaView, setMalaView] = useState(false);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(KEY));
      if (Number.isSafeInteger(saved) && saved >= 0) setCount(saved);
    } catch {}
  }, []);
  const save = (n: number) => {
    setCount(n);
    try { localStorage.setItem(KEY, String(n)); } catch {}
  };
  const tap = () => {
    const next = count + 1;
    save(next);
    const full = next % 108 === 0;
    if (buzz) navigator.vibrate?.(full ? [200, 100, 200] : 30);
    if (sound && typeof AudioContext !== 'undefined') {
      const audio = new AudioContext(), osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = full ? 880 : 440;
      gain.gain.value = 0.08;
      osc.connect(gain).connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + (full ? 0.6 : 0.05));
      osc.onended = () => audio.close();
    }
  };

  return (
    <div className="tool-box jaap">
      <div className="result" role="status" aria-live="polite">
        <p className="big">{count % 108} <small>/ 108</small></p>
        <p>माला: <b>{Math.floor(count / 108)}</b> · कुल जाप (total): <b>{count}</b></p>
      </div>
      <label className="tick"><input type="checkbox" checked={malaView} onChange={e => setMalaView(e.target.checked)} />माला दृश्य (bead view)</label>
      {malaView && (
        <div role="img" aria-label={`${count % 108} of 108 beads counted`} style={{ width: 'min(100%, 320px)', aspectRatio: '1', position: 'relative', margin: '1rem auto' }}>
          {Array.from({ length: 108 }, (_, i) => {
            const angle = i * Math.PI * 2 / 108 - Math.PI / 2;
            return <span key={i} aria-hidden="true" style={{ position: 'absolute', left: `${50 + 46 * Math.cos(angle)}%`, top: `${50 + 46 * Math.sin(angle)}%`, width: '2.1%', aspectRatio: '1', borderRadius: '50%', transform: 'translate(-50%, -50%)', background: i < count % 108 ? '#d97706' : '#9ca3af' }} />;
          })}
          <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '1.5rem' }}>ॐ</span>
        </div>
      )}
      <button type="button" className="tap" onClick={tap}>जाप +1<small>Tap or press Space</small></button>
      <div className="row">
        <label className="tick"><input type="checkbox" checked={buzz} onChange={e => setBuzz(e.target.checked)} />कंपन (vibration)</label>
        <label className="tick"><input type="checkbox" checked={sound} onChange={e => setSound(e.target.checked)} />आवाज़ (sound)</label>
        <button type="button" className="chip" onClick={() => save(Math.max(0, count - 1))}>-1</button>
        <button type="button" className="chip" onClick={() => confirm('Reset the count to zero?') && save(0)}>Reset</button>
      </div>
    </div>
  );
}
