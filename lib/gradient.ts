// Gradient Generator ka hisaab: CSS, Tailwind, SVG aur canvas (PNG) ek hi data se.
import { fromHex, hslToRgb, toHex, type RGB } from './color';

export type Kind = 'linear' | 'radial' | 'conic';
export type Stop = { color: string; pos: number };
export type Grad = { kind: Kind; angle: number; circle: boolean; x: number; y: number; stops: Stop[] };

export const DEFAULT: Grad = { kind: 'linear', angle: 135, circle: false, x: 50, y: 50, stops: [{ color: '#6366f1', pos: 0 }, { color: '#ec4899', pos: 100 }] };

const r1 = (v: number) => Math.round(v * 10) / 10;
export const sorted = (s: Stop[]) => [...s].sort((a, b) => a.pos - b.pos);
const list = (g: Grad) => sorted(g.stops).map(s => `${s.color} ${r1(s.pos)}%`).join(', ');
const at = (g: Grad) => `at ${r1(g.x)}% ${r1(g.y)}%`;

export function css(g: Grad): string {
  if (g.kind === 'linear') return `linear-gradient(${Math.round(g.angle)}deg, ${list(g)})`;
  if (g.kind === 'radial') return `radial-gradient(${g.circle ? 'circle' : 'ellipse'} ${at(g)}, ${list(g)})`;
  return `conic-gradient(from ${Math.round(g.angle)}deg ${at(g)}, ${list(g)})`;
}

/** The colour at a point along the stops (0-100), for adding a new stop that does not change the look. */
export function colorAt(stops: Stop[], pos: number): string {
  const s = sorted(stops);
  if (pos <= s[0].pos) return s[0].color;
  if (pos >= s[s.length - 1].pos) return s[s.length - 1].color;
  const i = s.findIndex(x => x.pos >= pos);
  const a = s[i - 1], b = s[i], t = b.pos === a.pos ? 0 : (pos - a.pos) / (b.pos - a.pos);
  const A = fromHex(a.color)!, B = fromHex(b.color)!;
  return toHex({ r: A.r + (B.r - A.r) * t, g: A.g + (B.g - A.g) * t, b: A.b + (B.b - A.b) * t });
}

/** CSS with a plain colour first, for very old browsers and while the page paints. */
export const cssBlock = (g: Grad) => `background: ${colorAt(g.stops, 50)};\nbackground: ${css(g)};`;

/** Tailwind CSS v4 classes: from/via/to for up to three stops, an arbitrary value otherwise. */
export function tailwind(g: Grad): string {
  const s = sorted(g.stops);
  if (s.length > 3) return `bg-[${css(g).replace(/\s+/g, '_')}]`;
  const base = g.kind === 'linear' ? `bg-linear-${Math.round(g.angle)}`
    : g.kind === 'radial' ? `bg-radial-[${(g.circle ? 'circle_' : '') + at(g).replace(/ /g, '_')}]`
    : `bg-conic-${Math.round(g.angle)}`;
  const names = s.length === 2 ? ['from', 'to'] : ['from', 'via', 'to'];
  const ends = s.map((x, i) => `${names[i]}-[${x.color}]${(i === 0 && x.pos !== 0) || (i === s.length - 1 && x.pos !== 100) || (i > 0 && i < s.length - 1 && x.pos !== 50) ? ` ${names[i]}-${r1(x.pos)}%` : ''}`);
  return [base, ...ends].join(' ');
}

/** Where a CSS linear gradient line starts and ends in a w x h box (the CSS spec's rule). */
export function line(angle: number, w: number, h: number): [number, number, number, number] {
  const a = (angle * Math.PI) / 180, len = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
  const dx = (Math.sin(a) * len) / 2, dy = (-Math.cos(a) * len) / 2;
  return [w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy];
}

// Radial "farthest-corner": circle uses the farthest corner distance; ellipse keeps the box's shape
function radii(g: Grad, w: number, h: number): [number, number] {
  const cx = (g.x / 100) * w, cy = (g.y / 100) * h;
  const fx = Math.max(cx, w - cx), fy = Math.max(cy, h - cy);
  if (g.circle) { const r = Math.hypot(fx, fy); return [r, r]; }
  return [fx * Math.SQRT2, fy * Math.SQRT2];
}

const n = (v: number) => Math.round(v * 100) / 100;

/** An SVG file of the gradient. Conic gradients have no SVG equivalent, so they return null. */
export function svg(g: Grad, w: number, h: number): string | null {
  if (g.kind === 'conic') return null;
  const stops = sorted(g.stops).map(s => `<stop offset="${r1(s.pos)}%" stop-color="${s.color}"/>`).join('');
  let def: string;
  if (g.kind === 'linear') {
    const [x1, y1, x2, y2] = line(g.angle, w, h);
    def = `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${stops}</linearGradient>`;
  } else {
    const [rx, ry] = radii(g, w, h), cx = (g.x / 100) * w, cy = (g.y / 100) * h;
    def = `<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${n(cx)} ${n(cy)}) scale(${n(rx)} ${n(ry)})">${stops}</radialGradient>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${def}</defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
}

/** Paints the gradient on a canvas, for PNG download. */
export function paint(ctx: CanvasRenderingContext2D, g: Grad, w: number, h: number) {
  const cx = (g.x / 100) * w, cy = (g.y / 100) * h;
  let fill: CanvasGradient, k = 1;
  if (g.kind === 'linear') fill = ctx.createLinearGradient(...line(g.angle, w, h));
  else if (g.kind === 'conic') fill = ctx.createConicGradient(((g.angle - 90) * Math.PI) / 180, cx, cy); // canvas 0 = east, CSS 0 = north
  else {
    // Ellipse: a circle squashed vertically around its centre
    const [rx, ry] = radii(g, w, h);
    k = ry / rx;
    ctx.setTransform(1, 0, 0, k, 0, cy * (1 - k));
    fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
  }
  for (const s of sorted(g.stops)) fill.addColorStop(Math.min(1, Math.max(0, s.pos / 100)), s.color);
  ctx.fillStyle = fill;
  ctx.fillRect(0, -cy * (1 - k) / k, w, h / k);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** Short text for a share link. */
export const encode = (g: Grad) => new URLSearchParams({
  k: g.kind[0], a: String(Math.round(g.angle)), c: g.circle ? '1' : '0', x: String(r1(g.x)), y: String(r1(g.y)),
  s: sorted(g.stops).map(s => `${s.color.slice(1)}@${r1(s.pos)}`).join(','),
}).toString();

export function decode(q: string): Grad | null {
  const p = new URLSearchParams(q.replace(/^#/, ''));
  const stops = (p.get('s') ?? '').split(',').map(x => x.split('@')).map(([c, pos]) => ({ color: fromHex(c ?? '') ? toHex(fromHex(c)!) : '', pos: Number(pos) }))
    .filter(s => s.color && Number.isFinite(s.pos) && s.pos >= 0 && s.pos <= 100);
  if (stops.length < 2) return null;
  const kind = ({ l: 'linear', r: 'radial', c: 'conic' } as const)[p.get('k') as 'l' | 'r' | 'c'] ?? 'linear';
  const num = (k: string, d: number, max: number) => { const v = Number(p.get(k)); return Number.isFinite(v) && v >= 0 && v <= max ? v : d; };
  return { kind, angle: num('a', 135, 360), circle: p.get('c') === '1', x: num('x', 50, 100), y: num('y', 50, 100), stops: stops.slice(0, 10) };
}

export const PRESETS: [string, Grad][] = ([
  ['Sunset', 'linear', 135, ['#ff7e5f', '#feb47b']],
  ['Ocean', 'linear', 120, ['#2193b0', '#6dd5ed']],
  ['Indigo pink', 'linear', 135, ['#6366f1', '#ec4899']],
  ['Mango', 'linear', 90, ['#ffe259', '#ffa751']],
  ['Mint', 'linear', 160, ['#00b09b', '#96c93d']],
  ['Night sky', 'linear', 180, ['#0f2027', '#203a43', '#2c5364']],
  ['Peach', 'linear', 45, ['#ffecd2', '#fcb69f']],
  ['Tiranga', 'linear', 180, ['#ff9933', '#ffffff', '#138808']],
  ['Aurora', 'radial', 0, ['#a8ff78', '#78ffd6', '#3a7bd5']],
  ['Glow', 'radial', 0, ['#fdfbfb', '#c3cfe2']],
  ['Rainbow', 'conic', 0, ['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff0000']],
  ['Pie', 'conic', 45, ['#f43f5e', '#f59e0b', '#10b981', '#f43f5e']],
] as [string, Kind, number, string[]][]).map(([name, kind, angle, colors]) => [name, {
  kind, angle, circle: false, x: 50, y: 50, stops: colors.map((color, i) => ({ color, pos: r1((i / (colors.length - 1)) * 100) })),
}]);

/** Two or three colours that sit well together. */
export function random(rand = Math.random): Grad {
  const h = rand() * 360, count = rand() < 0.35 ? 3 : 2, step = 30 + rand() * 60;
  const color = (i: number): RGB => hslToRgb(h + i * step, 60 + rand() * 30, 45 + rand() * 25);
  return { ...DEFAULT, angle: Math.round(rand() * 8) * 45, stops: Array.from({ length: count }, (_, i) => ({ color: toHex(color(i)), pos: count === 2 ? i * 100 : i * 50 })) };
}
