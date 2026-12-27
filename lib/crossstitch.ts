// Photo to cross-stitch pattern: reduce the picture to a grid of cells and a small set of colours.
export const SYMBOLS = 'ABCDEFGHJKLMNPRSTUVWXYZ2345679+*#@%&=?'.split('');
export const MAX_COLOURS = SYMBOLS.length;

export type Pattern = { w: number; h: number; palette: string[]; grid: Int16Array; counts: number[] };

const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const rnd = (seed: number) => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

/** Pick k colours with k-means (k-means++ start, fixed seed so the same picture gives the same pattern). */
export function palette(px: [number, number, number][], k: number, iterations = 14): [number, number, number][] {
  if (!px.length) return [];
  const r = rnd(12345);
  const uniq = new Map<string, [number, number, number]>();
  px.forEach(p => uniq.set(p.join(','), p));
  k = Math.min(k, uniq.size);
  const cs: [number, number, number][] = [px[Math.floor(r() * px.length)]];
  const d2 = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  while (cs.length < k) {
    const dist = px.map(p => Math.min(...cs.map(c => d2(p, c))));
    const total = dist.reduce((a, b) => a + b, 0);
    if (total === 0) break;
    let t = r() * total, i = 0;
    for (; i < dist.length - 1; i++) { t -= dist[i]; if (t <= 0) break; }
    cs.push(px[i]);
  }
  for (let it = 0; it < iterations; it++) {
    const sum = cs.map(() => [0, 0, 0, 0]);
    for (const p of px) {
      let best = 0, bd = Infinity;
      for (let j = 0; j < cs.length; j++) { const d = d2(p, cs[j]); if (d < bd) { bd = d; best = j; } }
      sum[best][0] += p[0]; sum[best][1] += p[1]; sum[best][2] += p[2]; sum[best][3]++;
    }
    sum.forEach((s, j) => { if (s[3]) cs[j] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  return cs.map(c => [Math.round(c[0]), Math.round(c[1]), Math.round(c[2])] as [number, number, number]);
}

/**
 * rgba: pixels of the picture already reduced to w x h cells (one pixel per cell).
 * Cells that are nearly transparent, or (leaveLight) very light, get no stitch (-1).
 */
export function makePattern(rgba: Uint8ClampedArray | number[], w: number, h: number, colours: number, leaveLight = false): Pattern {
  const cells: ([number, number, number] | null)[] = [];
  for (let i = 0; i < w * h; i++) {
    const [r, g, b, a] = [rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2], rgba[i * 4 + 3]];
    const light = leaveLight && r > 238 && g > 238 && b > 238;
    cells.push(a < 40 || light ? null : [r, g, b]);
  }
  const pal = palette(cells.filter((c): c is [number, number, number] => !!c), Math.min(colours, MAX_COLOURS));
  const grid = new Int16Array(w * h).fill(-1);
  const counts = pal.map(() => 0);
  cells.forEach((c, i) => {
    if (!c) return;
    let best = 0, bd = Infinity;
    pal.forEach((p, j) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (d < bd) { bd = d; best = j; } });
    grid[i] = best; counts[best]++;
  });
  // darkest colours first is not needed; order by how many stitches
  const order = pal.map((_, i) => i).sort((a, b) => counts[b] - counts[a]);
  const remap = new Map(order.map((o, n) => [o, n]));
  return { w, h, palette: order.map(i => hex(...pal[i])), grid: grid.map(v => (v < 0 ? -1 : remap.get(v)!)), counts: order.map(i => counts[i]) };
}

/** Thread for one colour: strand-lengths in metres and whole skeins (6 strands, 8 m). An estimate only. */
export function thread(stitches: number, fabricCount: number, strands: number) {
  const perStitchCm = (2 * Math.SQRT2 * (2.54 / fabricCount)) * 2.5 * strands; // two diagonals, 2.5x for the back and waste
  const metres = (stitches * perStitchCm) / 100;
  return { metres, skeins: Math.max(1, Math.ceil(metres / 48)) };
}
