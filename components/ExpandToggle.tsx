'use client';
import { useEffect, useState } from 'react';

const KEY = 'kx-wide';
const set = (on: boolean) => {
  const d = document.documentElement;
  if (on) d.dataset.wide = '1'; else delete d.dataset.wide;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* storage blocked */ }
  // canvases, previews and the on-screen keyboard re-measure on resize
  requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
};

// Header button: the tool page uses the whole screen width (not the browser's Fullscreen). Hidden on narrow screens by CSS.
export function ExpandToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(document.documentElement.dataset.wide === '1');
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && document.documentElement.dataset.wide === '1') { set(false); setOn(false); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  return (
    <button type="button" className="th-btn th-expand" aria-pressed={on} title={on ? 'Back to the normal width (Esc)' : 'Use the full screen width'} onClick={() => { set(!on); setOn(!on); }}>
      <span aria-hidden="true">{on ? '⤡' : '⤢'}</span><span>{on ? 'Exit' : 'Expand'}</span>
    </button>
  );
}
