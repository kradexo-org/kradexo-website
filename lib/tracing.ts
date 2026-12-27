// Hindi tracing worksheet: the letter sets and the page layout in millimetres.
export const SWAR = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'अं', 'अः'];
export const VYANJAN = ['क', 'ख', 'ग', 'घ', 'ङ', 'च', 'छ', 'ज', 'झ', 'ञ', 'ट', 'ठ', 'ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न', 'प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह'];
export const SANYUKT = ['क्ष', 'त्र', 'ज्ञ', 'श्र'];
export const ANK = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
export const MATRAS = ['', 'ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ', 'ं', 'ः'];
export const MATRA_NAMES = ['no matra', 'aa', 'i', 'ee', 'u', 'oo', 'ri', 'e', 'ai', 'o', 'au', 'anusvar', 'visarg'];

export type Mode = 'swar' | 'vyanjan' | 'sanyukt' | 'ank' | 'barakhadi' | 'own';

export function itemsFor(mode: Mode, base: string, own: string): string[] {
  switch (mode) {
    case 'swar': return SWAR;
    case 'vyanjan': return VYANJAN;
    case 'sanyukt': return SANYUKT;
    case 'ank': return ANK;
    case 'barakhadi': { const b = [...base.trim()][0] ?? 'क'; return MATRAS.map(m => b + m); }
    default: return own.split(/[\n,]+/).map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 200);
  }
}

export type Layout = { paperW: number; paperH: number; margin: number; headerMm: number; rowMm: number; rows: number };
/** How many rows of the given height fit on one page. */
export function layout(rowMm: number, header: boolean): Layout {
  const paperW = 210, paperH = 297, margin = 12, headerMm = header ? 22 : 0;
  const rows = Math.max(1, Math.floor((paperH - 2 * margin - headerMm) / rowMm));
  return { paperW, paperH, margin, headerMm, rowMm, rows };
}
export const pageCount = (n: number, l: Layout) => Math.max(1, Math.ceil(n / l.rows));
