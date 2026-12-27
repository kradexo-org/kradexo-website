export type Person = { id: string; name: string; born: string; died: string; spouse: string; spouseBorn: string; spouseDied: string; note: string; parent: string };
export const MAX_PEOPLE = 300;
export const DISCLAIMER = { en: 'Family tree made with Kradexo. It is a personal record, not an official vanshavali or a legal certificate.', hi: 'यह पारिवारिक वृक्ष Kradexo से बना है। यह एक निजी रिकॉर्ड है, आधिकारिक वंशावली या कानूनी प्रमाणपत्र नहीं।' };

export const newId = () => 'p' + Math.random().toString(36).slice(2, 9);
export const blank = (parent = ''): Person => ({ id: newId(), name: '', born: '', died: '', spouse: '', spouseBorn: '', spouseDied: '', note: '', parent });

const S = (v: unknown, n = 80) => (typeof v === 'string' ? v.slice(0, n) : '');
/** Read a file made by Export. Returns the people or a message that says what is wrong. */
export function importJson(text: string): Person[] | string {
  let d: unknown;
  try { d = JSON.parse(text); } catch { return 'This is not a family tree file (it is not valid JSON).'; }
  const arr = Array.isArray(d) ? d : (d as { people?: unknown })?.people;
  if (!Array.isArray(arr) || !arr.length) return 'This file has no people in it.';
  if (arr.length > MAX_PEOPLE) return `This tree has more than ${MAX_PEOPLE} people.`;
  const people: Person[] = [];
  for (const x of arr) {
    if (!x || typeof x !== 'object' || typeof (x as Person).id !== 'string') return 'A person in the file has no id, so it is not a Kradexo family tree file.';
    const o = x as Record<string, unknown>;
    people.push({ id: S(o.id, 20), name: S(o.name), born: S(o.born, 20), died: S(o.died, 20), spouse: S(o.spouse), spouseBorn: S(o.spouseBorn, 20), spouseDied: S(o.spouseDied, 20), note: S(o.note, 120), parent: S(o.parent, 20) });
  }
  const ids = new Set(people.map(p => p.id));
  if (ids.size !== people.length) return 'Two people in the file have the same id.';
  for (const p of people) if (p.parent && !ids.has(p.parent)) p.parent = ''; // a missing parent becomes a new root
  // break loops (a person who is their own ancestor)
  for (const p of people) { const seen = new Set<string>([p.id]); let c = p; while (c.parent) { if (seen.has(c.parent)) { c.parent = ''; break; } seen.add(c.parent); c = people.find(q => q.id === c.parent)!; } }
  return people;
}

export const children = (ps: Person[], id: string) => ps.filter(p => p.parent === id);
export function descendants(ps: Person[], id: string): string[] { const out: string[] = []; const walk = (i: string) => children(ps, i).forEach(c => { out.push(c.id); walk(c.id); }); walk(id); return out; }

const BW = 132, BH = 54, GAP = 14, VGAP = 56, COUPLE = 10, PAD = 20, TOP = 36;
export type Box = { id: string; x: number; y: number; w: number; h: number; gen: number; who: 'p' | 's' };

export function layout(ps: Person[]) {
  const roots = ps.filter(p => !p.parent);
  const nodeW = (p: Person) => (p.spouse.trim() ? 2 * BW + COUPLE : BW);
  const widthOf = new Map<string, number>();
  const calc = (p: Person): number => { const kids = children(ps, p.id); const kw = kids.reduce((a, k) => a + calc(k), 0) + Math.max(0, kids.length - 1) * GAP; const w = Math.max(nodeW(p), kw); widthOf.set(p.id, w); return w; };
  roots.forEach(calc);
  const boxes: Box[] = [], links: { x1: number; y1: number; x2: number; y2: number }[] = []; let maxGen = 0;
  const place = (p: Person, left: number, gen: number) => {
    maxGen = Math.max(maxGen, gen);
    const w = widthOf.get(p.id)!, cx = left + w / 2, y = TOP + gen * (BH + VGAP), nw = nodeW(p), x0 = cx - nw / 2;
    boxes.push({ id: p.id, x: x0, y, w: BW, h: BH, gen, who: 'p' });
    if (p.spouse.trim()) { boxes.push({ id: p.id, x: x0 + BW + COUPLE, y, w: BW, h: BH, gen, who: 's' }); links.push({ x1: x0 + BW, y1: y + BH / 2, x2: x0 + BW + COUPLE, y2: y + BH / 2 }); }
    const kids = children(ps, p.id); if (!kids.length) return;
    const fromY = y + BH, busY = y + BH + VGAP / 2, toY = y + BH + VGAP;
    const kw = kids.reduce((a, k) => a + widthOf.get(k.id)!, 0) + (kids.length - 1) * GAP;
    let kl = left + (w - kw) / 2; const centres: number[] = [];
    for (const k of kids) { const kwid = widthOf.get(k.id)!; place(k, kl, gen + 1); centres.push(kl + kwid / 2); kl += kwid + GAP; }
    links.push({ x1: cx, y1: fromY, x2: cx, y2: busY });
    if (centres.length > 1) links.push({ x1: centres[0], y1: busY, x2: centres[centres.length - 1], y2: busY });
    centres.forEach(c => links.push({ x1: c, y1: busY, x2: c, y2: toY }));
  };
  let left = PAD + 70;
  for (const r of roots) { place(r, left, 0); left += widthOf.get(r.id)! + GAP * 2; }
  const width = Math.max(300, left - GAP * 2 + PAD), height = TOP + (maxGen + 1) * (BH + VGAP) - VGAP + PAD + 30;
  return { boxes, links, width, height, generations: roots.length ? maxGen + 1 : 0 };
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const life = (b: string, d: string) => (b || d ? `${b || '?'} – ${d}`.replace(/ – $/, '') : '');
function fit(s: string, max: number) { return s.length > max ? s.slice(0, max - 1) + '…' : s; }

export function treeSvg(ps: Person[], lang: 'en' | 'hi', title = ''): { svg: string; width: number; height: number } {
  const L = layout(ps), byId = new Map(ps.map(p => [p.id, p]));
  const gl = lang === 'hi' ? 'पीढ़ी' : 'Gen.';
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${L.width}" height="${L.height}" viewBox="0 0 ${L.width} ${L.height}" font-family="'Noto Sans Devanagari','Nirmala UI',Mangal,system-ui,Arial,sans-serif"><rect width="100%" height="100%" fill="#fff"/>`;
  if (title) s += `<text x="${L.width / 2}" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#111">${esc(title)}</text>`;
  for (const l of L.links) s += `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#555" stroke-width="1.5"/>`;
  for (let g = 0; g < L.generations; g++) s += `<text x="8" y="${TOP + g * (BH + VGAP) + BH / 2 + 4}" font-size="11" fill="#777">${gl} ${g + 1}</text>`;
  for (const b of L.boxes) {
    const p = byId.get(b.id)!, sp = b.who === 's';
    const name = sp ? p.spouse : p.name, lf = sp ? life(p.spouseBorn, p.spouseDied) : life(p.born, p.died);
    s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${sp ? '#fdf2f8' : '#eff6ff'}" stroke="#334155" stroke-width="1.2"/>`
      + `<text x="${b.x + b.w / 2}" y="${b.y + (lf ? 23 : 31)}" text-anchor="middle" font-size="13" font-weight="600" fill="#111">${esc(fit(name || '—', 18))}</text>`
      + (lf ? `<text x="${b.x + b.w / 2}" y="${b.y + 39}" text-anchor="middle" font-size="10.5" fill="#444">${esc(fit(lf, 24))}</text>` : '')
      + (!sp && p.note ? `<title>${esc(p.note)}</title>` : '');
  }
  s += `<text x="${L.width / 2}" y="${L.height - 8}" text-anchor="middle" font-size="9.5" fill="#777">${esc(DISCLAIMER[lang])}</text></svg>`;
  return { svg: s, width: L.width, height: L.height };
}

export const SAMPLE: Person[] = [
  { id: 'a', name: 'Dada ji', born: '1940', died: '2015', spouse: 'Dadi ji', spouseBorn: '1945', spouseDied: '', note: '', parent: '' },
  { id: 'b', name: 'Papa', born: '1968', died: '', spouse: 'Mummy', spouseBorn: '1971', spouseDied: '', note: '', parent: 'a' },
  { id: 'c', name: 'Chacha', born: '1972', died: '', spouse: '', spouseBorn: '', spouseDied: '', note: '', parent: 'a' },
  { id: 'd', name: 'Aap', born: '1995', died: '', spouse: '', spouseBorn: '', spouseDied: '', note: '', parent: 'b' },
  { id: 'e', name: 'Bhai / Behen', born: '1999', died: '', spouse: '', spouseBorn: '', spouseDied: '', note: '', parent: 'b' },
];
