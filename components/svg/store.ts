'use client';
import { useSyncExternalStore } from 'react';
import { SAMPLE, type Format } from '@/lib/svg';

// One state for all five SVG tabs. It lives in memory while you switch tabs, and in
// sessionStorage so a reload or a full page load keeps it. Nothing leaves the browser.
export type Bg = 'checker' | 'white' | 'black' | 'custom';
export type State = {
  code: string; name: string;
  preview: { bg: Bg; colour: string; zoom: number | 'fit' };
  png: { format: Format; scale: number; width: number | null; transparent: boolean; colour: string };
  uri: { kind: 'encoded' | 'base64'; clean: boolean; embed: boolean };
  jsx: { name: string; typescript: boolean; props: boolean; currentColor: boolean; removeSize: boolean };
};

const KEY = 'kx-svg-workspace';
const DEFAULT: State = {
  code: SAMPLE, name: 'image.svg',
  preview: { bg: 'checker', colour: '#ffffff', zoom: 'fit' },
  png: { format: 'png', scale: 1, width: null, transparent: true, colour: '#ffffff' },
  uri: { kind: 'encoded', clean: true, embed: true },
  jsx: { name: '', typescript: true, props: true, currentColor: false, removeSize: false },
};

let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<State> | null;
    state = saved ? { ...DEFAULT, ...saved, preview: { ...DEFAULT.preview, ...saved.preview }, png: { ...DEFAULT.png, ...saved.png }, uri: { ...DEFAULT.uri, ...saved.uri }, jsx: { ...DEFAULT.jsx, ...saved.jsx } } : DEFAULT;
  } catch { state = DEFAULT; }
  return state;
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function update(change: Partial<State> | ((s: State) => Partial<State>)) {
  const now = load();
  state = { ...now, ...(typeof change === 'function' ? change(now) : change) };
  listeners.forEach(l => l());
  clearTimeout(timer);
  timer = setTimeout(() => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* too big or blocked: keep it in memory */ } }, 200);
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useWorkspace = () => useSyncExternalStore(subscribe, load, () => DEFAULT);
