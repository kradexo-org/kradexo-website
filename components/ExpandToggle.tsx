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
    <button type="button" className="th-btn th-expand th-icon-only" aria-pressed={on} aria-label={on ? 'Exit full width' : 'Expand to full width'} title={on ? 'Exit (Esc)' : 'Expand'} onClick={() => { set(!on); setOn(!on); }}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{on ? <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" /> : <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />}</svg>
    </button>
  );
}
