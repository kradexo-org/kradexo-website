// QR codes on the device: content formats, drawing (canvas, SVG, PDF), CSV lists and reading codes back.
import QRCode from 'qrcode';
import jsQR from 'jsqr';

export type Level = 'L' | 'M' | 'Q' | 'H';
export type Kind = 'text' | 'url' | 'wifi' | 'vcard' | 'email' | 'sms' | 'phone';
export type Fields = Record<string, string>;

export type Style = { size: number; margin: number; level: Level; fg: string; bg: string; logo: string | null; logoScale: number };

// Wi-Fi and contact formats need these characters escaped with a backslash
const escWifi = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
const escCard = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([;,])/g, '\\$1');
const phone = (s: string) => s.replace(/[^\d+]/g, '');

/** The text a scanner reads, built from the form for each kind. */
export function payload(kind: Kind, f: Fields): string {
  const v = (k: string) => (f[k] ?? '').trim();
  switch (kind) {
    case 'text': return f.text ?? '';
    case 'url': { const u = v('url'); return !u || /^[a-z][\w+.-]*:/i.test(u) ? u : 'https://' + u; }
    case 'wifi': {
      if (!v('ssid')) return '';
      const auth = f.auth || 'WPA';
      return `WIFI:T:${auth};S:${escWifi(f.ssid ?? '')};${auth === 'nopass' ? '' : `P:${escWifi(f.password ?? '')};`}${f.hidden === '1' ? 'H:true;' : ''};`;
    }
    case 'vcard': {
      if (!v('first') && !v('last') && !v('org')) return '';
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${escCard(v('last'))};${escCard(v('first'))};;;`, `FN:${escCard([v('first'), v('last')].filter(Boolean).join(' ') || v('org'))}`];
      if (v('org')) lines.push(`ORG:${escCard(v('org'))}`);
      if (v('title')) lines.push(`TITLE:${escCard(v('title'))}`);
      if (v('tel')) lines.push(`TEL;TYPE=CELL:${phone(v('tel'))}`);
      if (v('email')) lines.push(`EMAIL:${escCard(v('email'))}`);
      if (v('site')) lines.push(`URL:${escCard(v('site'))}`);
      if (v('address')) lines.push(`ADR:;;${escCard(v('address'))};;;;`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    case 'email': {
      if (!v('to')) return '';
      const q = new URLSearchParams();
      if (v('subject')) q.set('subject', v('subject'));
      if (v('body')) q.set('body', f.body ?? '');
      const qs = q.toString().replace(/\+/g, '%20');
      return `mailto:${v('to')}${qs ? '?' + qs : ''}`;
    }
    case 'sms': return v('tel') ? `SMSTO:${phone(v('tel'))}:${f.message ?? ''}` : '';
    case 'phone': return v('tel') ? `tel:${phone(v('tel'))}` : '';
  }
}

/** What a scanned text is, in words, plus the parts worth showing. */
export function describe(text: string): { kind: string; parts: [string, string][]; link?: string } {
  const unesc = (s: string) => s.replace(/\\(.)/g, '$1');
  if (/^WIFI:/i.test(text)) {
    const get = (k: string) => { const m = text.match(new RegExp(`[:;]${k}:((?:\\\\.|[^;])*)`, 'i')); return m ? unesc(m[1]) : ''; };
    return { kind: 'Wi-Fi network', parts: [['Network', get('S')], ['Password', get('P')], ['Security', get('T') || 'none'], ['Hidden', /H:true/i.test(text) ? 'yes' : 'no']] };
  }
  if (/^BEGIN:VCARD/i.test(text)) {
    const get = (k: string) => { const m = text.match(new RegExp(`^${k}(?:;[^:\\n]*)?:(.*)$`, 'im')); return m ? m[1].trim().replace(/\\n/g, ' ').replace(/\\(.)/g, '$1') : ''; };
    return { kind: 'Contact card', parts: [['Name', get('FN')], ['Phone', get('TEL')], ['Email', get('EMAIL')], ['Company', get('ORG')], ['Website', get('URL')]].filter(p => p[1]) as [string, string][] };
  }
  if (/^mailto:/i.test(text)) {
    const u = new URL(text);
    return { kind: 'Email', parts: [['To', decodeURIComponent(u.pathname)], ['Subject', u.searchParams.get('subject') ?? ''], ['Message', u.searchParams.get('body') ?? '']].filter(p => p[1]) as [string, string][], link: text };
  }
  if (/^SMSTO:/i.test(text)) { const [, n, ...m] = text.split(':'); return { kind: 'Text message', parts: [['To', n], ['Message', m.join(':')]], link: `sms:${n}` }; }
  if (/^tel:/i.test(text)) return { kind: 'Phone number', parts: [['Number', text.slice(4)]], link: text };
  if (/^https?:\/\//i.test(text)) return { kind: 'Web link', parts: [['Link', text]], link: text };
  return { kind: 'Text', parts: [] };
}

export class QrError extends Error {}

/** The module grid. Throws a clear error when the text is too long for the level. */
export function matrix(text: string, level: Level): { n: number; dark: (r: number, c: number) => boolean } {
  if (!text) throw new QrError('Type something to put in the code.');
  try {
    const q = QRCode.create(text, { errorCorrectionLevel: level });
    const n = q.modules.size;
    return { n, dark: (r, c) => !!q.modules.get(r, c) };
  } catch {
    throw new QrError(`That is too much for one QR code at level ${level}. Shorten it or choose a lower error-correction level.`);
  }
}

/** Relative luminance contrast, so pale-on-white codes can be flagged before they fail to scan. */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
    const ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
export const inverted = (fg: string, bg: string) => {
  const l = (h: string) => { const n = parseInt(h.slice(1), 16); return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; };
  return l(fg) > l(bg);
};

// Logo plate in module units, centred and rounded to whole modules so it covers cleanly
const plate = (n: number, margin: number, scale: number) => {
  const side = Math.max(3, Math.round(n * scale) | 1);
  const at = margin + (n - side) / 2;
  return { at, side };
};

/** Draws onto a canvas of the given pixel size. */
export async function drawCanvas(canvas: HTMLCanvasElement, text: string, s: Style): Promise<void> {
  const m = matrix(text, s.level);
  const total = m.n + s.margin * 2;
  canvas.width = canvas.height = s.size;
  const ctx = canvas.getContext('2d')!;
  const k = s.size / total;
  ctx.fillStyle = s.bg;
  ctx.fillRect(0, 0, s.size, s.size);
  ctx.fillStyle = s.fg;
  // Integer edges keep neighbouring modules from showing hairline gaps
  for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) {
    if (!m.dark(r, c)) continue;
    const x0 = Math.round((c + s.margin) * k), y0 = Math.round((r + s.margin) * k);
    ctx.fillRect(x0, y0, Math.round((c + s.margin + 1) * k) - x0, Math.round((r + s.margin + 1) * k) - y0);
  }
  if (s.logo) {
    const img = await loadImage(s.logo);
    const p = plate(m.n, s.margin, s.logoScale);
    const pad = k * 0.5;
    ctx.fillStyle = s.bg;
    roundRect(ctx, p.at * k, p.at * k, p.side * k, p.side * k, k);
    const box = p.side * k - pad * 2;
    const f = Math.min(box / img.width, box / img.height);
    const w = img.width * f, h = img.height * f;
    ctx.drawImage(img, p.at * k + pad + (box - w) / 2, p.at * k + pad + (box - h) / 2, w, h);
  }
}

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
};

export const loadImage = (src: string) => new Promise<HTMLImageElement>((ok, bad) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => bad(new QrError('That image could not be read.'));
  img.src = src;
});

const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** A sharp SVG at any size. One path for all dark modules keeps the file small. */
export function svg(text: string, s: Style, logoSize?: { w: number; h: number }): string {
  const m = matrix(text, s.level);
  const total = m.n + s.margin * 2;
  let d = '';
  for (let r = 0; r < m.n; r++) {
    let c = 0;
    while (c < m.n) {
      if (!m.dark(r, c)) { c++; continue; }
      const start = c;
      while (c < m.n && m.dark(r, c)) c++;
      d += `M${start + s.margin} ${r + s.margin}h${c - start}v1h-${c - start}z`;
    }
  }
  let logo = '';
  if (s.logo) {
    const p = plate(m.n, s.margin, s.logoScale);
    const box = p.side - 1;
    const ratio = logoSize ? logoSize.w / logoSize.h : 1;
    const w = ratio >= 1 ? box : box * ratio, h = ratio >= 1 ? box / ratio : box;
    logo = `<rect x="${p.at}" y="${p.at}" width="${p.side}" height="${p.side}" rx="1" fill="${escXml(s.bg)}"/>` +
      `<image x="${p.at + 0.5 + (box - w) / 2}" y="${p.at + 0.5 + (box - h) / 2}" width="${w}" height="${h}" href="${escXml(s.logo)}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${s.size}" height="${s.size}" shape-rendering="crispEdges">` +
    `<rect width="${total}" height="${total}" fill="${escXml(s.bg)}"/><path fill="${escXml(s.fg)}" d="${d}"/>${logo}</svg>\n`;
}

/** A one-page PDF with the code drawn as vectors; a logo goes in as a JPEG. */
export async function pdf(text: string, s: Style): Promise<Blob> {
  const m = matrix(text, s.level);
  const total = m.n + s.margin * 2;
  const page = 288; // 4 inches
  const k = page / total;
  const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => (v / 255).toFixed(3)).join(' '); };
  const f = (n: number) => +n.toFixed(3);
  let ops = `${rgb(s.bg)} rg 0 0 ${page} ${page} re f\n${rgb(s.fg)} rg\n`;
  for (let r = 0; r < m.n; r++) {
    let c = 0;
    while (c < m.n) {
      if (!m.dark(r, c)) { c++; continue; }
      const start = c;
      while (c < m.n && m.dark(r, c)) c++;
      ops += `${f((start + s.margin) * k)} ${f(page - (r + s.margin + 1) * k)} ${f((c - start) * k)} ${f(k)} re\n`;
    }
  }
  ops += 'f\n';
  let jpeg: Uint8Array | null = null, jw = 0, jh = 0;
  if (s.logo) {
    const p = plate(m.n, s.margin, s.logoScale);
    const img = await loadImage(s.logo);
    const box = (p.side - 1) * k;
    const sc = Math.min(box / img.width, box / img.height);
    const w = img.width * sc, h = img.height * sc;
    // Flatten onto the background colour: JPEG has no transparency
    const cv = document.createElement('canvas');
    cv.width = jw = Math.max(1, Math.round(w * 4)); cv.height = jh = Math.max(1, Math.round(h * 4));
    const ctx = cv.getContext('2d')!;
    ctx.fillStyle = s.bg; ctx.fillRect(0, 0, jw, jh); ctx.drawImage(img, 0, 0, jw, jh);
    jpeg = new Uint8Array(await (await new Promise<Blob>((ok) => cv.toBlob(b => ok(b!), 'image/jpeg', 0.95))).arrayBuffer());
    const x = p.at * k, y = page - (p.at + p.side) * k;
    ops += `${rgb(s.bg)} rg ${f(x)} ${f(y)} ${f(p.side * k)} ${f(p.side * k)} re f\n`;
    ops += `q ${f(w)} 0 0 ${f(h)} ${f(x + 0.5 * k + (box - w) / 2)} ${f(y + 0.5 * k + (box - h) / 2)} cm /L Do Q\n`;
  }
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let len = 0;
  const push = (b: Uint8Array | string) => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); len += u.length; };
  const obj = (n: number, body: (Uint8Array | string)[]) => { offsets[n] = len; push(`${n} 0 obj\n`); body.forEach(push); push('\nendobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  obj(2, ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>']);
  obj(3, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page} ${page}] /Contents 4 0 R /Resources << ${jpeg ? '/XObject << /L 5 0 R >>' : ''} >> >>`]);
  const content = enc.encode(ops);
  obj(4, [`<< /Length ${content.length} >>\nstream\n`, content, '\nendstream']);
  if (jpeg) obj(5, [`<< /Type /XObject /Subtype /Image /Width ${jw} /Height ${jh} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, '\nendstream']);
  const count = jpeg ? 6 : 5;
  const xref = len;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let i = 1; i < count; i++) push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

/** RFC 4180 CSV: quoted fields, doubled quotes, commas and newlines inside quotes. Tabs work too. */
export function parseCsv(src: string): string[][] {
  const sep = !src.includes(',') && src.includes('\t') ? '\t' : ',';
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}

/** Rows to batch items: first column is the content, an optional second is the name. A header row is skipped. */
export function batchItems(src: string): { text: string; name: string }[] {
  const rows = parseCsv(src);
  if (rows.length && /^(content|text|url|data|value|link)$/i.test(rows[0][0]?.trim() ?? '')) rows.shift();
  const used = new Map<string, number>();
  return rows.map((r, i) => {
    const text = r[0].trim();
    let name = slug(r[1]?.trim() || text) || `qr-${i + 1}`;
    const n = used.get(name) ?? 0;
    used.set(name, n + 1);
    if (n) name += `-${n + 1}`;
    return { text, name };
  }).filter(x => x.text);
}

export const slug = (s: string) => s.replace(/^[a-z]+:\/\//i, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 50);

type Detector = { detect: (src: ImageBitmapSource) => Promise<{ rawValue: string }[]> };
let native: Detector | null = null;
let nativeOk = true;

/** Reads a QR code from a canvas, image or video frame. The browser's own reader goes first, jsQR after. */
export async function decode(src: HTMLCanvasElement | HTMLImageElement | HTMLVideoElement | ImageBitmap): Promise<string | null> {
  const BD = (globalThis as unknown as { BarcodeDetector?: new (o: object) => Detector }).BarcodeDetector;
  if (BD && nativeOk) {
    try {
      native ??= new BD({ formats: ['qr_code'] });
      // Some browsers list the reader but never answer; give up on it after one slow try
      const hit = await Promise.race([native.detect(src), new Promise<null>(ok => setTimeout(() => ok(null), 1200))]);
      if (hit === null) nativeOk = false;
      else if (hit[0]?.rawValue) return hit[0].rawValue;
    } catch { nativeOk = false; }
  }
  const w = 'videoWidth' in src ? src.videoWidth : 'naturalWidth' in src ? src.naturalWidth : src.width;
  const h = 'videoHeight' in src ? src.videoHeight : 'naturalHeight' in src ? src.naturalHeight : src.height;
  if (!w || !h) return null;
  // Big photos are slow for jsQR; 1200px keeps detail while staying quick
  const f = Math.min(1, 1200 / Math.max(w, h));
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * f); cv.height = Math.round(h * f);
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src as CanvasImageSource, 0, 0, cv.width, cv.height);
  const data = ctx.getImageData(0, 0, cv.width, cv.height);
  const hit = jsQR(data.data, cv.width, cv.height, { inversionAttempts: 'attemptBoth' });
  return hit?.data ?? null;
}
