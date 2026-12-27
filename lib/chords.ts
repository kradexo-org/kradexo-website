// Chord transposer. A line is a chord line only when every word on it is a chord; words in lyrics are never touched.
const ROOT = '[A-G][#b♯♭]?';
const CHORD = new RegExp(`^${ROOT}(?:maj|min|dim|aug|sus|add|alt|m|M|\\d+|/\\d+|[#b+\\-°ø^♯♭]|\\([^)\\s]*\\))*(?:/${ROOT})?$`);
export const isChord = (w: string) => CHORD.test(w);

const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const semi = (n: string) => { const b = NOTE[n[0]]; const m = n[1]; return (b + (m === '#' || m === '♯' ? 1 : m === 'b' || m === '♭' ? -1 : 0) + 120) % 12; };
export type Spell = 'sharps' | 'flats' | 'keep';

function moveNote(n: string, by: number, spell: Spell): string {
  const v = (semi(n) + by + 1200) % 12;
  if (spell === 'keep') return (/[b♭]/.test(n[1] ?? '') ? FLAT : SHARP)[v];
  return (spell === 'flats' ? FLAT : SHARP)[v];
}
export function transposeChord(c: string, by: number, spell: Spell): string {
  const m = /^([A-G][#b♯♭]?)(.*?)(?:\/([A-G][#b♯♭]?))?$/.exec(c);
  if (!m) return c;
  return moveNote(m[1], by, spell) + m[2] + (m[3] ? '/' + moveNote(m[3], by, spell) : '');
}

const tokens = (line: string) => [...line.matchAll(/\S+/g)].map(m => ({ w: m[0], i: m.index! }));
/** Chord lines may also carry "|" bar lines, "-" and "x2" markers; those are kept. */
const FILLER = /^(\||\|\||-|—|x\d+|\d+x|\(?x\d+\)?|%|N\.?C\.?)$/i;
export function isChordLine(line: string): boolean {
  const t = tokens(line); if (!t.length) return false;
  let chords = 0;
  for (const { w } of t) { if (isChord(w)) chords++; else if (!FILLER.test(w)) return false; }
  return chords > 0;
}

/** Move chords on one chord line, keeping each chord at its column. If a longer chord would run into the next, it pushes the next one right. */
export function shiftChordLine(line: string, by: number, spell: Spell): string {
  const t = tokens(line); let out = '', col = 0;
  for (const { w, i } of t) {
    const nw = isChord(w) ? transposeChord(w, by, spell) : w;
    const at = Math.max(i, col === 0 && out === '' ? i : col + (out ? 1 : 0));
    out += ' '.repeat(Math.max(0, at - out.length)) + nw; col = out.length;
  }
  return out;
}

/** ChordPro style [Am] inside the lyric line. */
const INLINE = /\[([^\]\s]+)\]/g;
export function shiftInline(line: string, by: number, spell: Spell) {
  return line.replace(INLINE, (m, c: string) => (isChord(c) ? `[${transposeChord(c, by, spell)}]` : m));
}

export function transposeText(text: string, by: number, spell: Spell, opts: { allLines?: boolean } = {}): string {
  return text.replace(/\r\n?/g, '\n').split('\n').map(l => {
    if (INLINE.test(l)) { INLINE.lastIndex = 0; return shiftInline(l, by, spell); }
    INLINE.lastIndex = 0;
    return isChordLine(l) || (opts.allLines && l.trim()) ? shiftChordLine(l, by, spell) : l;
  }).join('\n');
}

export const NOTE_NAMES = SHARP;
/** The key written on top of the song is also a chord. Guess it from the first chord, for a label only. */
export function firstChord(text: string): string | null {
  for (const l of text.split('\n')) { if (isChordLine(l)) return tokens(l).find(t => isChord(t.w))!.w; const m = /\[([^\]\s]+)\]/.exec(l); if (m && isChord(m[1])) return m[1]; }
  return null;
}
