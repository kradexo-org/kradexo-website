// 1D barcode encoders: Code 128, EAN-13, EAN-8, UPC-A, Code 39 and ITF (interleaved 2 of 5).
// Output is a string of modules, '1' = bar, '0' = space. No browser code, so tests can import it.
export type Kind = 'code128' | 'ean13' | 'ean8' | 'upca' | 'code39' | 'itf';
export const KINDS: { id: Kind; name: string; hint: string }[] = [
  { id: 'code128', name: 'Code 128', hint: 'Any text: letters, digits and symbols. Best for labels, stock and shipping.' },
  { id: 'ean13', name: 'EAN-13', hint: '12 digits (the 13th, a check digit, is added) or all 13.' },
  { id: 'ean8', name: 'EAN-8', hint: '7 digits (the 8th, a check digit, is added) or all 8.' },
  { id: 'upca', name: 'UPC-A', hint: '11 digits (the 12th, a check digit, is added) or all 12.' },
  { id: 'code39', name: 'Code 39', hint: 'Capital letters, digits and - . space $ / + %.' },
  { id: 'itf', name: 'ITF (2 of 5)', hint: 'Digits only, an even number of them (a 0 is put in front if needed).' },
];

const C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').split(' ');

const bars = (widths: string) => { let out = '', bar = true; for (const w of widths) { out += (bar ? '1' : '0').repeat(Number(w)); bar = !bar; } return out; };

export function code128(text: string): string {
  const codes: number[] = [];
  const run = (i: number) => { let n = 0; while (i + n < text.length && text[i + n] >= '0' && text[i + n] <= '9') n++; return n; };
  let i = 0, set: 'B' | 'C' = 'B';
  if (run(0) >= 4 || (text.length === 2 && run(0) === 2)) { set = 'C'; codes.push(105); } else codes.push(104);
  while (i < text.length) {
    if (set === 'C') {
      if (run(i) >= 2) { codes.push(Number(text.slice(i, i + 2))); i += 2; } else { codes.push(100); set = 'B'; }
    } else if (run(i) >= 4) { codes.push(99); set = 'C'; }
    else {
      const c = text.charCodeAt(i);
      if (c < 32 || c > 126) throw new Error(`Code 128 here handles standard keyboard characters only: "${text[i]}" is not one.`);
      codes.push(c - 32); i++;
    }
  }
  const sum = codes.reduce((s, c, k) => s + c * (k === 0 ? 1 : k), 0) % 103;
  codes.push(sum, 106);
  return codes.map(c => bars(C128[c])).join('');
}

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const R = L.map(p => [...p].map(b => (b === '1' ? '0' : '1')).join(''));
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** Check digit for EAN/UPC: from the right, the first data digit has weight 3, then 1, 3, 1... */
export function eanCheck(data: string): number {
  let s = 0;
  [...data].reverse().forEach((d, i) => { s += Number(d) * (i % 2 === 0 ? 3 : 1); });
  return (10 - (s % 10)) % 10;
}

export function ean13(d: string): string {
  const par = PARITY[Number(d[0])];
  let out = '101';
  for (let i = 1; i <= 6; i++) out += (par[i - 1] === 'L' ? L : G)[Number(d[i])];
  out += '01010';
  for (let i = 7; i <= 12; i++) out += R[Number(d[i])];
  return out + '101';
}
export const upca = (d: string) => ean13('0' + d);
export function ean8(d: string): string {
  let out = '101';
  for (let i = 0; i < 4; i++) out += L[Number(d[i])];
  out += '01010';
  for (let i = 4; i < 8; i++) out += R[Number(d[i])];
  return out + '101';
}

const C39: Record<string, string> = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn', $: 'nwnwnwnnn', '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn' };
const wn = (p: string) => { let out = '', bar = true; for (const c of p) { out += (bar ? '1' : '0').repeat(c === 'w' ? 3 : 1); bar = !bar; } return out; };
export const code39 = (t: string) => [...`*${t}*`].map(c => wn(C39[c])).join('0');

const ITF = ['nnwwn', 'wnnnw', 'nwnnw', 'wwnnn', 'nnwnw', 'wnwnn', 'nwwnn', 'nnnww', 'wnnwn', 'nwnwn'];
export function itf(t: string): string {
  let out = '1010'; // start: narrow bar, space, bar, space
  for (let i = 0; i < t.length; i += 2) {
    const a = ITF[Number(t[i])], b = ITF[Number(t[i + 1])];
    for (let k = 0; k < 5; k++) out += '1'.repeat(a[k] === 'w' ? 3 : 1) + '0'.repeat(b[k] === 'w' ? 3 : 1);
  }
  return out + '11101'; // stop: wide bar, narrow space, narrow bar
}

export type Encoded = { modules: string; text: string; shown: string; note?: string };

/** Check the text for the format and build the bars. Returns an error message or the barcode. */
export function encode(kind: Kind, raw: string): Encoded | string {
  const t = raw.trim();
  if (!t) return 'Type the text or number to encode.';
  const digits = /^\d+$/.test(t);
  try {
    switch (kind) {
      case 'code128': return { modules: code128(t), text: t, shown: t };
      case 'code39': {
        const u = t.toUpperCase();
        const bad = [...u].filter(c => !(c in C39) || c === '*');
        if (bad.length) return `Code 39 cannot hold ${[...new Set(bad)].map(c => `"${c}"`).join(' ')}. Use capital letters, digits and - . space $ / + %.`;
        return { modules: code39(u), text: u, shown: `*${u}*` };
      }
      case 'itf': {
        if (!digits) return 'ITF holds digits only.';
        const d = t.length % 2 ? '0' + t : t;
        return { modules: itf(d), text: d, shown: d, note: d !== t ? 'A 0 was put in front because ITF needs an even number of digits.' : undefined };
      }
      case 'ean13': case 'upca': case 'ean8': {
        const full = kind === 'ean13' ? 13 : kind === 'upca' ? 12 : 8;
        if (!digits) return 'This format holds digits only.';
        if (t.length !== full && t.length !== full - 1) return `${KINDS.find(k => k.id === kind)!.name} needs ${full - 1} digits (the check digit is added for you) or all ${full}. You typed ${t.length}.`;
        const data = t.slice(0, full - 1), want = eanCheck(data);
        if (t.length === full && Number(t[full - 1]) !== want) return `The last digit should be ${want} for these digits, not ${t[full - 1]}. Remove it and the correct check digit will be added, or fix a wrong digit.`;
        const all = data + want;
        return { modules: kind === 'ean13' ? ean13(all) : kind === 'upca' ? upca(all) : ean8(all), text: all, shown: all, note: t.length === full - 1 ? `Check digit ${want} added.` : undefined };
      }
    }
  } catch (e) { return e instanceof Error ? e.message : 'Could not encode this.'; }
}

/** Draw as SVG. moduleW is the width of one module in px, so the picture is crisp at 1x, 2x... */
export function svgOf(e: Encoded, kind: Kind, opts: { moduleW?: number; height?: number; text?: boolean; quiet?: number } = {}): { svg: string; width: number; height: number } {
  const mw = opts.moduleW ?? 2, h = opts.height ?? 80, q = (opts.quiet ?? 10) * mw, withText = opts.text !== false;
  const w = e.modules.length * mw + 2 * q, th = withText ? mw * 8 + 4 : 0, H = h + th;
  let rects = '';
  for (let i = 0; i < e.modules.length;) {
    if (e.modules[i] === '1') { let j = i; while (e.modules[j] === '1') j++; rects += `<rect x="${q + i * mw}" y="0" width="${(j - i) * mw}" height="${h}"/>`; i = j; } else i++;
  }
  const fs = mw * 7;
  const label = (s: string, x: number) => `<text x="${x}" y="${h + th - 3}" font-family="monospace" font-size="${fs}" text-anchor="middle">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
  let text = '';
  if (withText) {
    if (kind === 'ean13' || kind === 'upca') {
      const t = e.text, left = kind === 'ean13' ? t.slice(1, 7) : t.slice(0, 6), right = kind === 'ean13' ? t.slice(7) : t.slice(6);
      text = (kind === 'ean13' ? label(t[0], q - mw * 5) : '') + label(left.split('').join(' '), q + mw * (3 + 21)) + label(right.split('').join(' '), q + mw * (3 + 42 + 5 + 21));
    } else if (kind === 'ean8') text = label(e.text.slice(0, 4).split('').join(' '), q + mw * (3 + 14)) + label(e.text.slice(4).split('').join(' '), q + mw * (3 + 28 + 5 + 14));
    else text = label(e.shown, w / 2);
  }
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}"><rect width="${w}" height="${H}" fill="#fff"/><g fill="#000">${rects}</g>${text}</svg>`, width: w, height: H };
}
