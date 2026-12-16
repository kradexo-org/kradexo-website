'use client';
import { useEffect } from 'react';

// Tool ki patti (Reset, Share, Copy) public/panel.js bharta hai; React ke chalu hone ke baad hi.
export function PanelInit() {
  useEffect(() => {
    const w = window as Window & { kxPanel?: () => void };
    if (w.kxPanel) return w.kxPanel();
    if (!document.querySelector('script[src="/panel.js"]')) document.head.append(Object.assign(document.createElement('script'), { src: '/panel.js' }));
  }, []);
  return null;
}
