// Page ranges for the PDF tools: "1-3, 5, 8-" and back. No browser code, so tests can use it too.

export type Ranges = { ranges: [number, number][] } | { error: string };

/** "1-3, 5, 8-" into page ranges (1-based, inclusive). Empty text means every page. */
export function parseRanges(text: string, total: number): Ranges {
  const t = text.trim();
  if (!t) return { ranges: [[1, total]] };
  const out: [number, number][] = [];
  for (const part of t.split(/[,;]+/).map(p => p.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)?\s*(?:(-|–|to)\s*(\d+)?)?$/i);
    if (!m || (!m[1] && !m[3])) return { error: `"${part}" is not a page or a range. Write it like 1-3, 5, 8-10.` };
    const a = m[1] ? Number(m[1]) : 1;
    const b = m[2] ? (m[3] ? Number(m[3]) : total) : a;
    if (a < 1 || b < 1) return { error: 'Pages start at 1.' };
    if (a > total || b > total) return { error: `This PDF has ${total} page${total === 1 ? '' : 's'}, so ${Math.max(a, b)} is out of range.` };
    if (a > b) return { error: `"${part}" runs backwards. Write it as ${b}-${a}.` };
    out.push([a, b]);
  }
  return { ranges: out };
}

/** Every page in the ranges, in order, without repeats. */
export const pagesOf = (ranges: [number, number][]) => {
  const seen = new Set<number>(), list: number[] = [];
  for (const [a, b] of ranges) for (let p = a; p <= b; p++) if (!seen.has(p)) { seen.add(p); list.push(p); }
  return list;
};

/** The shortest way to write a set of pages: [1,2,3,5] -> "1-3, 5". */
export function rangesText(pages: Iterable<number>): string {
  const s = [...new Set(pages)].sort((a, b) => a - b), out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(j > i ? `${s[i]}-${s[j]}` : `${s[i]}`);
    i = j;
  }
  return out.join(', ');
}

/** Groups of N pages: 7 pages by 3 -> 1-3, 4-6, 7. */
export const chunks = (total: number, n: number): [number, number][] =>
  Array.from({ length: Math.ceil(total / n) }, (_, i) => [i * n + 1, Math.min(total, (i + 1) * n)]);
