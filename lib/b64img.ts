// Image <-> Base64. Sab browser mein; kuch upload nahi hota.

export const MAX_IMAGE = 10 * 1024 * 1024;
export const INLINE_WARN = 100 * 1024;

export const EXT: Record<string, string> = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg',
  'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico', 'image/bmp': 'bmp', 'image/avif': 'avif',
};

const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));

/** The image type from the file's first bytes, so a wrong extension or data URL label does not matter. */
export function sniff(b: Uint8Array): string | null {
  if (starts(b, [0x89, 0x50, 0x4e, 0x47])) return 'image/png';
  if (starts(b, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (ascii(b, 0, 4) === 'GIF8') return 'image/gif';
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return 'image/webp';
  if (ascii(b, 4, 4) === 'ftyp' && /avi[fs]/.test(ascii(b, 8, 4))) return 'image/avif';
  if (starts(b, [0, 0, 1, 0])) return 'image/x-icon';
  if (ascii(b, 0, 2) === 'BM') return 'image/bmp';
  const head = new TextDecoder().decode(b.subarray(0, 1024)).replace(/^\uFEFF/, '').trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return 'image/svg+xml';
  return null;
}

export const bytes = (n: number) => n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`;

/** Bytes to Base64, in chunks so big images do not overflow the call stack. */
export function encode(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

export type Decoded = { mime: string; data: Uint8Array; b64: string } | { error: string };

/** Accepts raw Base64 (standard or URL-safe), a data URL, or a data URL inside HTML, CSS or Markdown. */
export function decode(input: string): Decoded {
  const s = input.trim();
  if (!s) return { error: 'Paste Base64 or a data URL above.' };
  const m = s.match(/data:([\w/+.-]*)((?:;[\w-]+=[^;,]*)*)(;base64)?,([^"')\s>]*)/i);
  let label = '';
  let raw = s;
  if (m) {
    label = m[1].toLowerCase();
    if (!m[3]) {
      // data:image/svg+xml,<svg...> (URL-encoded, not Base64)
      let text: string;
      try { text = decodeURIComponent(m[4]); } catch { return { error: 'The data URL has a broken %-escape.' }; }
      const data = new TextEncoder().encode(text);
      const mime = sniff(data) ?? label;
      return mime.startsWith('image/') ? { mime, data, b64: encode(data) } : { error: 'This data URL is not an image.' };
    }
    raw = m[4];
  } else if (/^data:/i.test(s)) return { error: 'This data URL is incomplete. It needs a comma before the data.' };
  let b64 = raw.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  try { b64 = decodeURIComponent(b64); } catch { /* plain Base64 has no % */ }
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) return { error: 'This is not valid Base64. It may only use letters, digits, + and /, with = at the end.' };
  b64 = b64.replace(/=+$/, '');
  if (b64.length % 4 === 1) return { error: 'This Base64 is cut short. Check that you copied all of it.' };
  b64 += '='.repeat((4 - (b64.length % 4)) % 4);
  let bin: string;
  try { bin = atob(b64); } catch { return { error: 'This is not valid Base64.' }; }
  const data = Uint8Array.from(bin, c => c.charCodeAt(0));
  const mime = sniff(data) ?? (label.startsWith('image/') ? label : '');
  if (!mime) return { error: 'This decodes, but not to an image the tool knows (PNG, JPG, GIF, WebP, SVG, ICO, BMP or AVIF).' };
  return { mime, data, b64 };
}

export const FORMATS = [
  ['url', 'Data URL'], ['b64', 'Base64 only'], ['img', 'HTML <img>'], ['css', 'CSS'], ['md', 'Markdown'], ['json', 'JSON'],
] as const;
export type Format = typeof FORMATS[number][0];

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The same image as ready-to-paste text in each format. */
export function snippet(format: Format, mime: string, b64: string, name = 'image', w?: number, h?: number): string {
  const url = `data:${mime};base64,${b64}`;
  const alt = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'image';
  switch (format) {
    case 'url': return url;
    case 'b64': return b64;
    case 'img': return `<img src="${url}" alt="${attr(alt)}"${w && h ? ` width="${w}" height="${h}"` : ''}>`;
    case 'css': return `background-image: url("${url}");`;
    case 'md': return `![${alt.replace(/[[\]]/g, '')}](${url})`;
    case 'json': return JSON.stringify({ name, type: mime, base64: b64 });
  }
}
