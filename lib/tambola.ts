// Tambola (housie) tickets. A ticket is 3 rows x 9 columns: 15 numbers, 5 in every row, 1 to 3 in every column,
// column c holds 1-9 / 10-19 / ... / 80-90, and the numbers in a column go up from top to bottom.
export type Ticket = (number | null)[][]; // [row][col]
export type Rng = () => number;

export const seeded = (seed: number): Rng => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
// Random numbers come from the browser's secure generator, taken 512 at a time (one call for each number is slow)
let pool = new Uint32Array(512), at = 512;
export const cryptoRng: Rng = () => { if (at >= pool.length) { crypto.getRandomValues(pool); at = 0; } return pool[at++] / 4294967296; };

const shuffle = <T,>(a: T[], r: Rng): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const colRange = (c: number): [number, number] => (c === 0 ? [1, 9] : c === 8 ? [80, 90] : [c * 10, c * 10 + 9]);

/** Which rows get a number in each column, so that every row has exactly 5. counts[c] = how many in column c. */
function placeRows(counts: number[], r: Rng): boolean[][] | null {
  const rows = [0, 0, 0];
  const grid: boolean[][] = [[], [], []];
  const subsets = (n: number) => (n === 1 ? [[0], [1], [2]] : n === 2 ? [[0, 1], [0, 2], [1, 2]] : [[0, 1, 2]]);
  const go = (c: number): boolean => {
    if (c === 9) return rows.every(x => x === 5);
    for (const s of shuffle(subsets(counts[c]), r)) {
      if (s.some(i => rows[i] >= 5)) continue;
      s.forEach(i => rows[i]++);
      [0, 1, 2].forEach(i => (grid[i][c] = s.includes(i)));
      // the columns still to come must be able to fill what is missing
      const left = counts.slice(c + 1).reduce((a, b) => a + b, 0), need = rows.reduce((a, x) => a + (5 - x), 0);
      if (left === need && go(c + 1)) return true;
      s.forEach(i => rows[i]--);
    }
    return false;
  };
  return go(0) ? grid : null;
}

function columnCounts(r: Rng): number[] {
  for (;;) {
    const c = Array(9).fill(1);
    let extra = 6;
    while (extra > 0) { const i = Math.floor(r() * 9); if (c[i] < 3) { c[i]++; extra--; } }
    return c;
  }
}

function build(counts: number[], pool: number[][], r: Rng): Ticket | null {
  const place = placeRows(counts, r);
  if (!place) return null;
  const t: Ticket = [Array(9).fill(null), Array(9).fill(null), Array(9).fill(null)];
  for (let c = 0; c < 9; c++) {
    const nums = pool[c].slice(0, counts[c]).sort((a, b) => a - b);
    let k = 0;
    for (let row = 0; row < 3; row++) if (place[row][c]) t[row][c] = nums[k++];
  }
  return t;
}

const allNumbers = (c: number) => { const [a, b] = colRange(c); return Array.from({ length: b - a + 1 }, (_, i) => a + i); };

/** One ticket. */
export function makeTicket(r: Rng): Ticket {
  for (;;) {
    const pool = Array.from({ length: 9 }, (_, c) => shuffle(allNumbers(c), r));
    const t = build(columnCounts(r), pool, r);
    if (t) return t;
  }
}

export const key = (t: Ticket) => t.flat().map(x => x ?? 0).join(',');

/** n different tickets (no two the same). */
export function makeTickets(n: number, r: Rng): Ticket[] {
  const seen = new Set<string>(), out: Ticket[] = [];
  while (out.length < n) { const t = makeTicket(r); if (!seen.has(key(t))) { seen.add(key(t)); out.push(t); } }
  return out;
}

/** A strip of 6 tickets that together use every number from 1 to 90 exactly once. */
export function makeStrip(r: Rng): Ticket[] {
  const totals = [9, 10, 10, 10, 10, 10, 10, 10, 11];
  for (let attempt = 0; attempt < 5000; attempt++) {
    const left = [...totals];
    const counts: number[][] = [];
    let ok = true;
    for (let tk = 0; tk < 6 && ok; tk++) {
      const remaining = 5 - tk;
      let row: number[] | null = null;
      for (let tries = 0; tries < 200 && !row; tries++) {
        const c = columnCounts(r);
        if (c.every((x, i) => left[i] - x >= remaining && left[i] - x <= 3 * remaining)) row = c;
      }
      if (!row) { ok = false; break; }
      row.forEach((x, i) => (left[i] -= x));
      counts.push(row);
    }
    if (!ok || left.some(x => x !== 0)) continue;
    const pools = Array.from({ length: 9 }, (_, c) => shuffle(allNumbers(c), r));
    const strip: Ticket[] = [];
    for (let tk = 0; tk < 6; tk++) {
      const pool = pools.map((p, c) => p.splice(0, counts[tk][c]));
      const t = build(counts[tk], pool, r);
      if (!t) { strip.length = 0; break; }
      strip.push(t);
    }
    if (strip.length === 6) return strip;
  }
  throw new Error('could not build a strip');
}

export function validTicket(t: Ticket): string | null {
  if (t.length !== 3 || t.some(r => r.length !== 9)) return 'shape';
  if (t.some(r => r.filter(x => x !== null).length !== 5)) return 'row count';
  const seen = new Set<number>();
  for (let c = 0; c < 9; c++) {
    const [a, b] = colRange(c), col = t.map(r => r[c]).filter((x): x is number => x !== null);
    if (col.length < 1 || col.length > 3) return `column ${c} count`;
    for (let i = 0; i < col.length; i++) { if (col[i] < a || col[i] > b) return `column ${c} range`; if (i && col[i] <= col[i - 1]) return `column ${c} order`; if (seen.has(col[i])) return 'duplicate'; seen.add(col[i]); }
  }
  return seen.size === 15 ? null : 'total';
}

export const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const say = (n: number) => (n < 20 ? words[n] : tens[Math.floor(n / 10)] + (n % 10 ? `-${words[n % 10]}` : ''));
/** "47" is called "four seven, forty-seven". */
export const callOut = (n: number) => (n < 10 ? `Number ${say(n)}` : `${[...String(n)].map(d => words[Number(d)]).join(', ')}. ${say(n)}`);
