// Rang badalne ke hisaab: HEX, RGB, HSL, HSV, CMYK, rang ke sets, aur sabse paas wala naam.
// Colour Picker aur Gradient Generator dono yahi use karte hain.

export type RGB = { r: number; g: number; b: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, d = 0) => { const f = 10 ** d; return Math.round(v * f) / f; };

export const toHex = ({ r, g, b }: RGB) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');

export function fromHex(s: string): RGB | null {
  const m = s.trim().replace(/^#/, '').match(/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length <= 4) h = [...h].map(c => c + c).join('');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

export function rgbToHsl({ r, g, b }: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100; h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

export function rgbToHsv({ r, g, b }: RGB): [number, number, number] {
  const [h] = rgbToHsl({ r, g, b });
  const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255;
  return [h, max ? ((max - min) / max) * 100 : 0, max * 100];
}

export function hsvToRgb(h: number, s: number, v: number): RGB {
  s = clamp(s, 0, 100) / 100; v = clamp(v, 0, 100) / 100;
  const l = v * (1 - s / 2), sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return hslToRgb(h, sl * 100, l * 100);
}

export function rgbToCmyk({ r, g, b }: RGB): [number, number, number, number] {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k >= 1) return [0, 0, 0, 100];
  return [((1 - r / 255 - k) / (1 - k)) * 100, ((1 - g / 255 - k) / (1 - k)) * 100, ((1 - b / 255 - k) / (1 - k)) * 100, k * 100];
}

export const cmykToRgb = (c: number, m: number, y: number, k: number): RGB => {
  const f = (v: number) => 255 * (1 - clamp(v, 0, 100) / 100) * (1 - clamp(k, 0, 100) / 100);
  return { r: f(c), g: f(m), b: f(y) };
};

export type Format = 'hex' | 'rgb' | 'hsl' | 'hsv' | 'cmyk';
export const FORMATS: [Format, string][] = [['hex', 'HEX'], ['rgb', 'RGB'], ['hsl', 'HSL'], ['hsv', 'HSV'], ['cmyk', 'CMYK']];

/** How each format is written for copying, the way CSS and design tools expect it. */
export function format(c: RGB, f: Format): string {
  switch (f) {
    case 'hex': return toHex(c);
    case 'rgb': return `rgb(${[c.r, c.g, c.b].map(v => Math.round(v)).join(', ')})`;
    case 'hsl': { const [h, s, l] = rgbToHsl(c); return `hsl(${round(h)}, ${round(s)}%, ${round(l)}%)`; }
    case 'hsv': { const [h, s, v] = rgbToHsv(c); return `hsv(${round(h)}, ${round(s)}%, ${round(v)}%)`; }
    case 'cmyk': return `cmyk(${rgbToCmyk(c).map(v => round(v) + '%').join(', ')})`;
  }
}

const numbers = (s: string) => (s.match(/-?\d*\.?\d+/g) ?? []).map(Number);

/** Reads what someone typed into one format's box. Brackets, % and the format name are optional. */
export function parse(s: string, f: Format): RGB | null {
  const t = s.trim().toLowerCase();
  if (!t) return null;
  if (f === 'hex') return fromHex(t) ?? named(t);
  const n = numbers(t.replace(/^[a-z]+a?\(/, '('));
  const ok = (len: number, max: number[]) => n.length >= len && n.slice(0, len).every((v, i) => v >= 0 && v <= max[i]);
  if (f === 'rgb' && ok(3, [255, 255, 255])) return { r: n[0], g: n[1], b: n[2] };
  if (f === 'hsl' && ok(3, [360, 100, 100])) return hslToRgb(n[0], n[1], n[2]);
  if (f === 'hsv' && ok(3, [360, 100, 100])) return hsvToRgb(n[0], n[1], n[2]);
  if (f === 'cmyk' && ok(4, [100, 100, 100, 100])) return cmykToRgb(n[0], n[1], n[2], n[3]);
  return null;
}

/** Mixes toward white (t > 0) or black (t < 0). */
export const mix = (c: RGB, t: number): RGB => {
  const to = t > 0 ? 255 : 0, a = Math.abs(t);
  return { r: c.r + (to - c.r) * a, g: c.g + (to - c.g) * a, b: c.b + (to - c.b) * a };
};

/** Five lighter, the colour itself, and four darker. */
export const shades = (c: RGB) => [0.85, 0.7, 0.5, 0.3, 0.15, 0, -0.2, -0.4, -0.6, -0.8].map(t => toHex(mix(c, t)));

export function harmonies(c: RGB): [string, string[]][] {
  const [h, s, l] = rgbToHsl(c);
  const at = (...deg: number[]) => deg.map(d => toHex(hslToRgb(h + d, s, l)));
  return [
    ['Complementary', at(0, 180)],
    ['Analogous', at(-30, 0, 30)],
    ['Triadic', at(0, 120, 240)],
    ['Split complementary', at(0, 150, 210)],
    ['Square', at(0, 90, 180, 270)],
  ];
}

// CSS ke 148 naam (grey/gray dono nahi, ek hi)
const NAMES = 'aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32'
  .split(' ').reduce<[string, RGB][]>((a, v, i, all) => (i % 2 ? a : [...a, [v, fromHex(all[i + 1])!]]), []);

const ALIAS: Record<string, string> = { grey: 'gray', fuchsia: 'magenta', cyan: 'aqua' };

/** A CSS colour name typed into the HEX box, such as "tomato" or "grey". */
export function named(s: string): RGB | null {
  const k = s.replace(/\s+/g, '');
  const hit = NAMES.find(([n]) => n === (ALIAS[k] ?? k.replace('grey', 'gray')));
  return hit ? hit[1] : null;
}

// Insaan ki aankh ke hisaab se doori (CIE Lab, deltaE 76)
function lab({ r, g, b }: RGB): [number, number, number] {
  const lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const x = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047), y = f(R * 0.2126 + G * 0.7152 + B * 0.0722), z = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** The closest CSS colour name, and whether it is an exact match. */
export function nearestName(c: RGB): { name: string; exact: boolean } {
  const [l, a, b] = lab(c);
  let best = NAMES[0], dist = Infinity;
  for (const n of NAMES) {
    const [l2, a2, b2] = lab(n[1]);
    const d = (l - l2) ** 2 + (a - a2) ** 2 + (b - b2) ** 2;
    if (d < dist) { dist = d; best = n; }
  }
  return { name: best[0], exact: toHex(best[1]) === toHex(c) };
}

/** Black or white text, whichever reads better on this colour. */
export const textOn = (c: RGB) => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 150 ? '#000000' : '#ffffff');
