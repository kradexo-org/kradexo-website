// A PDF only records "this text sits here". This rebuilds lines, paragraphs and headings from that.
// No browser code, so tests can run it too.

export type Item = { str: string; x: number; y: number; w: number; size: number; bold: boolean; italic: boolean };
export type Run = { text: string; bold: boolean; italic: boolean; size: number };
export type Block = { kind: 'p' | 'h1' | 'h2' | 'h3'; align: 'left' | 'center' | 'right'; runs: Run[]; indent: number; list: boolean };
export type Page = { width: number; height: number; items: Item[] };

type Line = { y: number; x: number; right: number; size: number; runs: Run[] };

const median = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };

/** Font name to bold/italic, e.g. "ABCDEF+Calibri-BoldItalic". */
export const fontStyle = (name: string) => ({ bold: /bold|black|heavy|semibold|demi/i.test(name), italic: /italic|oblique/i.test(name) });

// Pieces on one baseline make a line; a gap between them becomes a space
function lines(items: Item[]): Line[] {
  const list = items.filter(i => i.str.trim() || i.str === ' ').sort((a, b) => b.y - a.y || a.x - b.x);
  const out: Line[] = [];
  for (const it of list) {
    const line = out.find(l => Math.abs(l.y - it.y) <= Math.max(2, Math.min(l.size, it.size) * 0.45));
    if (line) (line as Line & { parts: Item[] }).parts.push(it);
    else out.push(Object.assign({ y: it.y, x: 0, right: 0, size: 0, runs: [] }, { parts: [it] }));
  }
  for (const l of out as (Line & { parts: Item[] })[]) {
    const parts = l.parts.sort((a, b) => a.x - b.x);
    l.x = parts[0].x;
    l.right = Math.max(...parts.map(p => p.x + p.w));
    l.size = median(parts.filter(p => p.str.trim()).map(p => p.size)) || parts[0].size;
    let end = -Infinity;
    for (const p of parts) {
      const gap = p.x - end;
      const text = (end > -Infinity && gap > p.size * 0.18 && !/^\s/.test(p.str) ? ' ' : '') + p.str;
      const last = l.runs[l.runs.length - 1];
      if (last && last.bold === p.bold && last.italic === p.italic && Math.abs(last.size - p.size) < 0.5) last.text += text;
      else l.runs.push({ text, bold: p.bold, italic: p.italic, size: p.size });
      end = Math.max(end, p.x + p.w);
    }
    l.runs = l.runs.filter(r => r.text);
    if (l.runs.length) { l.runs[0].text = l.runs[0].text.replace(/^\s+/, ''); const z = l.runs[l.runs.length - 1]; z.text = z.text.replace(/\s+$/, ''); }
    delete (l as Partial<{ parts: Item[] }>).parts;
  }
  return out.filter(l => l.runs.some(r => r.text.trim()));
}

const BULLET = /^\s*(?:[•●○■□▪◦‣∙·*-]|\(?\d{1,3}[.)]|\(?[a-z][.)]|[ivx]{1,4}[.)])\s/i;

/** Rebuilds paragraphs and headings from one page's text. `body` is the document's usual text size. */
export function blocks(page: Page, body: number): Block[] {
  const ls = lines(page.items);
  if (!ls.length) return [];
  const left = Math.min(...ls.map(l => l.x)), right = Math.max(...ls.map(l => l.right)), width = right - left;
  const gaps = ls.slice(1).map((l, i) => ls[i].y - l.y).filter(g => g > 0);
  const lead = median(gaps.filter(g => g < body * 2.2)) || body * 1.25;
  const out: Block[] = [];
  let cur: (Block & { last: Line }) | null = null;

  const align = (l: Line): Block['align'] => {
    const gl = l.x - left, gr = right - l.right, mid = (l.x + l.right) / 2, tol = Math.max(6, width * 0.04);
    // Centred on the page or on the text column, with room on both sides
    if (l.right - l.x < width * 0.85 && gl > width * 0.08 && (Math.abs(mid - page.width / 2) < tol || Math.abs(gl - gr) < tol)) return 'center';
    if (gl > width * 0.35 && gr < Math.max(4, width * 0.02)) return 'right';
    return 'left';
  };
  const kind = (size: number): Block['kind'] => (size >= body * 1.75 ? 'h1' : size >= body * 1.25 ? 'h2' : size >= body * 1.1 ? 'h3' : 'p');
  const allBold = (l: Line) => l.runs.every(r => r.bold || !r.text.trim());

  for (const l of ls) {
    let k = kind(l.size);
    // A short line that is all bold is a heading too
    if (k === 'p' && allBold(l) && l.right - l.x < width * 0.7 && l.runs.map(r => r.text).join('').length < 80) k = 'h3';
    const a = align(l);
    const isList = BULLET.test(l.runs[0].text);
    if (cur) {
      const gap = cur.last.y - l.y;
      const prevShort = cur.last.right < right - Math.max(l.size * 4, width * 0.15);
      const same = k === cur.kind && Math.abs(l.size - cur.last.size) < 0.6 && a === cur.align;
      const joins = same && !isList && gap > 0 && gap < lead * 1.45 && !(cur.kind === 'p' && prevShort && a === 'left')
        && !(a === 'left' && l.x - cur.last.x > l.size * 1.5 && cur.runs.length > 0 && cur.kind === 'p' && !cur.list);
      if (joins) {
        const lastRun = cur.runs[cur.runs.length - 1];
        const hyphen = /[A-Za-z]-$/.test(lastRun.text) && /^[a-z]/.test(l.runs[0].text);
        if (hyphen) lastRun.text = lastRun.text.slice(0, -1); else lastRun.text += ' ';
        for (const r of l.runs) {
          const z = cur.runs[cur.runs.length - 1];
          if (z.bold === r.bold && z.italic === r.italic && Math.abs(z.size - r.size) < 0.5) z.text += r.text; else cur.runs.push({ ...r });
        }
        cur.last = l;
        continue;
      }
    }
    if (cur) out.push(strip(cur));
    cur = { kind: k, align: a, runs: l.runs.map(r => ({ ...r })), indent: a === 'left' ? Math.max(0, Math.round(l.x - left)) : 0, list: isList, last: l };
  }
  if (cur) out.push(strip(cur));
  return out;
}

const strip = (b: Block & { last?: Line }): Block => { const { last: _, ...rest } = b; return rest; };

/** The usual text size across the document: the size most characters are set in. */
export function bodySize(pages: Page[]): number {
  const count = new Map<number, number>();
  for (const p of pages) for (const i of p.items) { const k = Math.round(i.size * 2) / 2; count.set(k, (count.get(k) ?? 0) + i.str.length); }
  let best = 11, n = -1;
  for (const [k, v] of count) if (v > n) { n = v; best = k; }
  return best;
}

/** Plain text of the blocks, for checking and for an empty-PDF test. */
export const textOf = (bs: Block[]) => bs.map(b => b.runs.map(r => r.text).join('')).join('\n');
