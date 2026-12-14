'use client';
import { useEffect, useState } from 'react';

const KEY = 'kx-jaap';

export function JaapCounter() {
  const [count, setCount] = useState(0);
  const [buzz, setBuzz] = useState(true);
  const [sound, setSound] = useState(false);

  useEffect(() => { try { setCount(Number(localStorage.getItem(KEY)) || 0); } catch {} }, []);
  const save = (n: number) => { setCount(n); try { localStorage.setItem(KEY, String(n)); } catch {} };

  const tap = () => {
    const next = count + 1;
    save(next);
    const full = next % 108 === 0;
    if (buzz) navigator.vibrate?.(full ? [200, 100, 200] : 30);
    if (sound) {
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
