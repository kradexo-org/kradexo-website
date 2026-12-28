// The SVG workspace's engine: read and check an SVG, clean it, embed outside images and fonts,
// draw it as PNG/JPEG/WebP, and turn it into a data URI. Browser only (uses DOMParser and canvas).

export const MAX_SVG = 5 * 1024 * 1024;
export const MAX_SIDE = 8192;
export const MAX_PIXELS = 36_000_000;
const SVG_NS = 'http://www.w3.org/2000/svg';

export const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#22d3ee"/>
      <stop offset="1" stop-color="#6366f1"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="48" fill="url(#sky)"/>
  <circle cx="168" cy="72" r="26" fill="#fde047"/>
  <path d="M28 196l58-78 40 52 26-30 60 56z" fill="#ffffff" opacity="0.92"/>
</svg>
`;

export type Problem = { message: string; line?: number; column?: number };
export type Parsed = { ok: true; doc: Document; svg: SVGSVGElement } | { ok: false; problem: Problem };

/** Reads SVG code; a broken one comes back with the line and the reason. */
export function parse(code: string): Parsed {
  const text = code.trim();
  if (!text) return { ok: false, problem: { message: 'Paste SVG code or open an .svg file.' } };
  if (!/<svg[\s>]/i.test(text)) return { ok: false, problem: { message: 'This is not SVG code. It must contain an <svg> tag.' } };
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const err = doc.querySelector('parsererror');
  if (err) {
    const raw = (err.textContent ?? '').replace(/\s+/g, ' ').trim();
    const at = raw.match(/line (\d+)(?: at column (\d+))?/i) ?? raw.match(/(\d+):(\d+)/);
    const why = raw.replace(/^.*?(error on line \d+ at column \d+:|XML Parsing Error:)\s*/i, '').replace(/Below is a rendering.*$/i, '').replace(/Location:.*$/i, '').trim();
    return { ok: false, problem: { message: friendly(why || 'The SVG code is not valid.'), line: at ? +at[1] : undefined, column: at?.[2] ? +at[2] : undefined } };
  }
  const svg = doc.documentElement;
  if (svg.localName !== 'svg') return { ok: false, problem: { message: 'The code must start with an <svg> tag.' } };
  if (svg.namespaceURI !== SVG_NS) return { ok: false, problem: { message: 'The <svg> tag needs xmlns="http://www.w3.org/2000/svg".' } };
  return { ok: true, doc, svg: svg as unknown as SVGSVGElement };
}

const friendly = (m: string) => m
  .replace(/^Opening and ending tag mismatch: (\S+) .* and (\S+)$/i, 'The <$1> tag is closed with </$2>.')
  .replace(/^Extra content at the end of the document$/i, 'There is extra text after the closing </svg>.')
  .replace(/^Premature end of data.*$/i, 'The code ends before every tag is closed.')
  .replace(/^attributes construct error$/i, 'An attribute is written wrongly, for example a missing quote.')
  .replace(/^Unescaped '<' not allowed in attributes values$/i, 'A quote is missing at the end of an attribute.');

const UNIT: Record<string, number> = { px: 1, pt: 4 / 3, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, em: 16, rem: 16 };
const length = (v: string | null) => {
  const m = v?.trim().match(/^([\d.]+)\s*(px|pt|pc|in|cm|mm|em|rem)?$/i);
  return m ? +m[1] * UNIT[(m[2] ?? 'px').toLowerCase()] : 0;
};
const viewBox = (svg: Element) => {
  const v = (svg.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number);
  return v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0 ? v : null;
};

export type Info = {
  width: number; height: number; viewBox: string; bytes: number;
  counts: { paths: number; shapes: number; text: number; images: number; groups: number; total: number };
  outside: string[]; fonts: string[]; scripts: boolean;
};

/** Size, element counts, outside links and fonts of a parsed SVG. */
export function info(svg: Element, code: string): Info {
  const vb = viewBox(svg);
  let w = length(svg.getAttribute('width')), h = length(svg.getAttribute('height'));
  if (vb) { if (!w && !h) { w = vb[2]; h = vb[3]; } else if (!w) w = h * vb[2] / vb[3]; else if (!h) h = w * vb[3] / vb[2]; }
  if (!w) w = 300; if (!h) h = 150;
  const all = [...svg.querySelectorAll('*')];
  const n = (sel: string) => svg.querySelectorAll(sel).length;
  return {
    width: Math.round(w * 100) / 100, height: Math.round(h * 100) / 100,
    viewBox: vb ? vb.join(' ') : '', bytes: new TextEncoder().encode(code).length,
    counts: { paths: n('path'), shapes: n('rect,circle,ellipse,line,polyline,polygon'), text: n('text'), images: n('image'), groups: n('g'), total: all.length + 1 },
    outside: outsideLinks(code), fonts: fontsUsed(svg), scripts: !!svg.querySelector('script,foreignObject') || all.some(e => [...e.attributes].some(a => /^on/i.test(a.name))),
  };
}

// @import "x", @import url("x") or @import url(x); quoted links may contain ";" (as in &amp;)
const IMPORT = /@import\s+(?:url\(\s*)?(["'])(.*?)\1\s*\)?|@import\s+url\(\s*([^)\s]+)\s*\)/gi;

/** Outside images, stylesheets and fonts the SVG links to. */
export function outsideLinks(code: string): string[] {
  const found = new Set<string>();
  for (const m of code.matchAll(/(?:xlink:)?href\s*=\s*["']\s*((?:https?:)?\/\/[^"'\s]+|(?!data:|#)[^"'\s]+\.(?:png|jpe?g|gif|webp|svg|avif|bmp))\s*["']/gi)) found.add(m[1]);
  for (const m of code.matchAll(IMPORT)) found.add(m[2] ?? m[3]);
  for (const m of code.matchAll(/url\(\s*["']?((?:https?:)?\/\/[^"')\s]+)["']?\s*\)/gi)) found.add(m[1]);
  return [...found].map(u => u.replace(/&amp;/g, '&'));
}

const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-\w+|inherit|initial|unset|emoji|math|fangsong)$/i;
function fontsUsed(svg: Element): string[] {
  const names = new Set<string>();
  const add = (list: string) => list.split(',').map(f => f.trim().replace(/^["']|["']$/g, '')).filter(f => f && !GENERIC.test(f)).forEach(f => names.add(f));
  for (const e of [svg, ...svg.querySelectorAll('*')]) {
    const a = e.getAttribute('font-family'); if (a) add(a);
    const s = e.getAttribute('style')?.match(/font-family\s*:\s*([^;]+)/i); if (s) add(s[1]);
  }
  for (const st of svg.querySelectorAll('style')) for (const m of (st.textContent ?? '').matchAll(/font-family\s*:\s*([^;}]+)/gi)) add(m[1]);
  return [...names];
}

/** Fonts the SVG asks for that this device does not have (fonts it defines itself are fine). */
export function missingFonts(fonts: string[], code: string): string[] {
  if (typeof document === 'undefined') return [];
  const defined = new Set([...code.matchAll(/@font-face\s*{[^}]*font-family\s*:\s*["']?([^"';}]+)/gi)].map(m => m[1].trim().toLowerCase()));
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return [];
  const width = (font: string) => { ctx.font = `72px ${font}`; return ctx.measureText('mmmmmmmmmmlli WQ@#').width; };
  // A font is missing when text measures the same as each fallback on its own
  return fonts.filter(f => !defined.has(f.toLowerCase()) && ['monospace', 'serif', 'sans-serif'].every(b => width(`"${f}", ${b}`) === width(b)));
}

/** Removes comments, editor data and extra spaces. Drawing stays the same. */
export function clean(code: string): string {
  const p = parse(code);
  if (!p.ok) return code;
  const { svg } = p;
  const editor = /^(inkscape|sodipodi|sketch|i|x|graph|a|figma|serif|ns\d+)$/i;
  const walk = (el: Element) => {
    for (const a of [...el.attributes]) {
      const [prefix] = a.name.includes(':') ? a.name.split(':') : [''];
      if ((prefix && editor.test(prefix)) || (a.name.startsWith('xmlns:') && editor.test(a.name.slice(6))) || a.name === 'data-name' || a.name === 'enable-background') el.removeAttribute(a.name);
    }
    for (const c of [...el.childNodes]) {
      if (c.nodeType === 8) c.remove();
      else if (c.nodeType === 1) {
        const e = c as Element;
        if (e.localName === 'metadata' || (e.prefix && editor.test(e.prefix))) e.remove(); else walk(e);
      } else if (c.nodeType === 3 && !c.textContent?.trim() && !['text', 'tspan', 'textPath', 'style'].includes(el.localName)) c.remove();
    }
  };
  walk(svg);
  if (!/xlink:/.test(svg.innerHTML)) svg.removeAttribute('xmlns:xlink');
  return new XMLSerializer().serializeToString(svg);
}

const toDataUrl = (blob: Blob) => new Promise<string>((ok, fail) => {
  const r = new FileReader();
  r.onload = () => ok(r.result as string);
  r.onerror = () => fail(r.error);
  r.readAsDataURL(blob);
});

const cache = new Map<string, Promise<string | null>>();
async function fetchAsDataUrl(url: string): Promise<string | null> {
  if (!cache.has(url)) cache.set(url, fetch(url, { mode: 'cors', credentials: 'omit' }).then(r => (r.ok ? r.blob() : null)).then(b => (b ? toDataUrl(b) : null)).catch(() => null));
  return cache.get(url)!;
}
async function fetchText(url: string): Promise<string | null> {
  const key = `text:${url}`;
  if (!cache.has(key)) cache.set(key, fetch(url, { mode: 'cors', credentials: 'omit' }).then(r => (r.ok ? r.text() : null)).catch(() => null));
  return cache.get(key)!;
}
const absolute = (u: string, base?: string) => { try { return new URL(u.startsWith('//') ? `https:${u}` : u, base).href; } catch { return null; } };

async function inlineCss(css: string, base: string | undefined, failed: Set<string>, depth = 0): Promise<string> {
  let out = css;
  for (const m of [...css.matchAll(new RegExp(`(?:${IMPORT.source})[^;]*;?`, 'gi'))]) {
    const link = (m[2] ?? m[3]).replace(/&amp;/g, '&');
    const url = absolute(link, base);
    const text = url && depth < 3 ? await fetchText(url) : null;
    if (text == null) { failed.add(link); continue; }
    out = out.replace(m[0], await inlineCss(text, url!, failed, depth + 1));
  }
  for (const m of [...out.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)]) {
    const raw = m[1].trim();
    if (raw.startsWith('data:') || raw.startsWith('#')) continue;
    const url = absolute(raw.replace(/&amp;/g, '&'), base);
    const data = url && /^https?:/.test(url) ? await fetchAsDataUrl(url) : null;
    if (!data) { failed.add(raw); continue; }
    out = out.replace(m[0], `url("${data}")`);
  }
  return out;
}

export type Embedded = { code: string; embedded: string[]; failed: string[] };

/** Downloads outside images, stylesheets and fonts and puts them inside the SVG, so a PNG includes them. */
export async function embed(code: string): Promise<Embedded> {
  const links = outsideLinks(code);
  if (!links.length) return { code, embedded: [], failed: [] };
  const p = parse(code);
  if (!p.ok) return { code, embedded: [], failed: [] };
  const failed = new Set<string>();
  const { svg } = p;
  for (const el of svg.querySelectorAll('image, use, feImage')) {
    for (const attr of ['href', 'xlink:href']) {
      const v = el.getAttribute(attr)?.trim();
      if (!v || v.startsWith('data:') || v.startsWith('#')) continue;
      const url = absolute(v);
      const data = url && /^https?:/.test(url) ? await fetchAsDataUrl(url) : null;
      if (!data) { failed.add(v); continue; }
      el.setAttribute(attr, data);
    }
  }
  for (const st of svg.querySelectorAll('style')) {
    const css = st.textContent ?? '';
    if (/@import|url\(/i.test(css)) st.textContent = await inlineCss(css, undefined, failed);
  }
  for (const el of svg.querySelectorAll('[style*="url("]')) el.setAttribute('style', await inlineCss(el.getAttribute('style')!, undefined, failed));
  const out = new XMLSerializer().serializeToString(svg);
  return { code: out, embedded: links.filter(l => !failed.has(l)), failed: links.filter(l => failed.has(l)) };
}

/** The SVG with a set drawing size, keeping its shape (adds a viewBox when it has none). */
export function sized(code: string, width: number, height: number): string {
  const p = parse(code);
  if (!p.ok) return code;
  const { svg } = p;
  if (!viewBox(svg)) {
    const i = info(svg, code);
    svg.setAttribute('viewBox', `0 0 ${i.width} ${i.height}`);
  }
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  return new XMLSerializer().serializeToString(svg);
}

export const svgBlob = (code: string) => new Blob([code], { type: 'image/svg+xml;charset=utf-8' });

export type Format = 'png' | 'jpeg' | 'webp';
export const EXT: Record<Format, string> = { png: 'png', jpeg: 'jpg', webp: 'webp' };

/** Draws the SVG at the given size and saves it as an image. `background` null keeps it transparent. */
export async function rasterize(code: string, width: number, height: number, format: Format, background: string | null, quality = 0.92): Promise<Blob> {
  const w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height));
  if (w > MAX_SIDE || h > MAX_SIDE || w * h > MAX_PIXELS) throw new Error(`That is too big to draw. Keep each side under ${MAX_SIDE.toLocaleString('en-IN')} pixels.`);
  const url = URL.createObjectURL(svgBlob(sized(code, w, h)));
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((ok, fail) => { img.onload = () => ok(); img.onerror = () => fail(new Error('The browser could not draw this SVG.')); img.src = url; });
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    const bg = format === 'jpeg' ? background ?? '#ffffff' : background;
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, `image/${format}`, quality));
    canvas.width = canvas.height = 0;
    if (!blob) throw new Error('The image could not be saved. Try a smaller size.');
    // A browser without WebP output silently gives PNG
    if (format === 'webp' && blob.type !== 'image/webp') throw new Error('This browser cannot save WebP. Choose PNG or JPEG.');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** URL-encoded data URI: the shortest form for CSS. Only characters that must be escaped are. */
export function dataUriEncoded(code: string): string {
  let s = code.trim().replace(/<\?xml[^>]*>\s*/i, '').replace(/<!DOCTYPE[^>]*>\s*/i, '').replace(/>\s+</g, '><').replace(/\s+/g, ' ');
  // Double quotes become single, so the whole URI fits in url("…") and src="…"
  if (!s.includes("'")) s = s.replace(/"/g, "'");
  return `data:image/svg+xml,${s.replace(/[\u0000-\u001f%#<>?[\\\]^`{|}"\u007f-\uffff]/g, c => encodeURIComponent(c))}`;
}

/** Base64 data URI (works everywhere, about a third bigger). */
export function dataUriBase64(code: string): string {
  const bytes = new TextEncoder().encode(code.trim());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:image/svg+xml;base64,${btoa(bin)}`;
}

export const bytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(n < 10240 ? 2 : 1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
export const stem = (name: string) => name.replace(/\.[^.]+$/, '') || 'image';
