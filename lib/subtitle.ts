// SRT and WebVTT: read, shift, stretch (two-point sync) and write again. Times are kept in milliseconds.
export type Cue = { start: number; end: number; text: string; id?: string; settings?: string };
export type Doc = { kind: 'srt' | 'vtt'; cues: Cue[]; head: string; problems: string[] };

const TS = /(?:(\d{1,3}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/;
const parseTime = (s: string) => { const m = TS.exec(s); if (!m) return null; return ((Number(m[1] ?? 0) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000 + Number(m[4].padEnd(3, '0')); };

export function pad(n: number, w = 2) { return String(n).padStart(w, '0'); }
export function fmt(ms: number, kind: 'srt' | 'vtt') {
  const t = Math.max(0, Math.round(ms)), h = Math.floor(t / 3600000), m = Math.floor(t / 60000) % 60, s = Math.floor(t / 1000) % 60, x = t % 1000;
  return `${pad(h)}:${pad(m)}:${pad(s)}${kind === 'srt' ? ',' : '.'}${pad(x, 3)}`;
}

export function parse(raw: string): Doc {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\s+$/, '');
  const kind: Doc['kind'] = /^WEBVTT/.test(text.trimStart()) ? 'vtt' : 'srt';
  const problems: string[] = [];
  const blocks = text.split(/\n{2,}/);
  let head = '';
  const cues: Cue[] = [];
  blocks.forEach((b, bi) => {
    const lines = b.split('\n');
    const ti = lines.findIndex(l => l.includes('-->'));
    if (ti < 0) { if (kind === 'vtt' && bi === 0) head = b; else if (b.trim() && !/^NOTE\b/.test(b)) problems.push(`Block ${bi + 1} has no time line and was kept as it is.`); if (b.trim() && ti < 0 && !(kind === 'vtt' && bi === 0)) head += (head ? '\n\n' : '') + b; return; }
    const [a, rest] = lines[ti].split('-->');
    const start = parseTime(a), endTxt = rest.trim().split(/\s+/)[0], end = parseTime(endTxt);
    if (start === null || end === null) { problems.push(`Line "${lines[ti].trim()}" is not a valid time line.`); return; }
    cues.push({ start, end, text: lines.slice(ti + 1).join('\n'), id: ti > 0 ? lines.slice(0, ti).join('\n') : undefined, settings: rest.trim().split(/\s+/).slice(1).join(' ') || undefined });
  });
  return { kind, cues, head: kind === 'vtt' ? head : '', problems };
}

/** new time = a * old + b, where a is the stretch and b the shift (ms). Cues that end before 0 are dropped; a start below 0 becomes 0. */
export function transform(d: Doc, a: number, b: number): { cues: Cue[]; dropped: number; clamped: number } {
  let dropped = 0, clamped = 0; const out: Cue[] = [];
  for (const c of d.cues) {
    const s = a * c.start + b, e = a * c.end + b;
    if (e <= 0) { dropped++; continue; }
    if (s < 0) clamped++;
    out.push({ ...c, start: Math.max(0, Math.round(s)), end: Math.round(e) });
  }
  return { cues: out, dropped, clamped };
}

/** Two points: the cue at index i should start at t1, the cue at index j should start at t2 (ms). */
export function twoPoint(d: Doc, i: number, t1: number, j: number, t2: number): { a: number; b: number } | null {
  const s1 = d.cues[i]?.start, s2 = d.cues[j]?.start;
  if (s1 === undefined || s2 === undefined || s1 === s2) return null;
  const a = (t2 - t1) / (s2 - s1);
  return { a, b: t1 - a * s1 };
}

export function write(d: Doc, cues: Cue[], kind: 'srt' | 'vtt' = d.kind): string {
  const body = cues.map((c, i) => {
    const id = kind === 'srt' ? String(i + 1) : c.id;
    return `${id !== undefined ? id + '\n' : ''}${fmt(c.start, kind)} --> ${fmt(c.end, kind)}${kind === 'vtt' && c.settings ? ' ' + c.settings : ''}\n${c.text}`;
  }).join('\n\n');
  return (kind === 'vtt' ? (d.kind === 'vtt' && d.head ? d.head : 'WEBVTT') + '\n\n' : '') + body + '\n';
}

/** Timestamp typed by a person: 1:02.5, 00:01:02,500, 62.5 or -1.5 (seconds). Returns ms. */
export function parseOffset(s: string): number | null {
  const t = s.trim(); if (!t) return null;
  const neg = t.startsWith('-'), u = t.replace(/^[+-]/, '');
  let ms: number | null = null;
  if (/^\d+(\.\d+)?$/.test(u)) ms = Number(u) * 1000;
  else { const p = u.split(':'); if (p.length <= 3 && p.every(x => /^\d+([.,]\d+)?$/.test(x))) ms = p.reduce((acc, x) => acc * 60 + Number(x.replace(',', '.')), 0) * 1000; }
  return ms === null ? null : (neg ? -ms : ms);
}

/** Decode file bytes. A BOM decides; otherwise valid UTF-8 is used; otherwise the encoding the person picked. */
export function decode(buf: ArrayBuffer, choice: string): { text: string; used: string } {
  const b = new Uint8Array(buf);
  const tryEnc = (enc: string, fatal = false) => new TextDecoder(enc, { fatal }).decode(b);
  if (choice === 'auto') {
    if (b[0] === 0xff && b[1] === 0xfe) return { text: tryEnc('utf-16le'), used: 'UTF-16 (little-endian)' };
    if (b[0] === 0xfe && b[1] === 0xff) return { text: tryEnc('utf-16be'), used: 'UTF-16 (big-endian)' };
    try { return { text: tryEnc('utf-8', true), used: 'UTF-8' }; } catch { return { text: tryEnc('windows-1252'), used: 'Windows-1252 (the file is not valid UTF-8)' }; }
  }
  return { text: tryEnc(choice), used: choice };
}
