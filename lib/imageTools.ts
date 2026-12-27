// Browser helpers shared by the image tools. Nothing here uploads anything.

/** Longest side we keep for editing, so a 100 MP photo cannot freeze a phone. */
export const MAX_SIDE = 6000;

export type Loaded = { bitmap: ImageBitmap; width: number; height: number; name: string; resized: boolean; bytes: number };

/** Decode a file with EXIF rotation applied. Very large images are scaled down to MAX_SIDE. */
export async function loadImage(file: File): Promise<Loaded> {
  if (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name)) throw new Error('This is not an image file.');
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new Error(`Could not read "${file.name}". It may be damaged or in a format this browser cannot open.`); }
  let resized = false;
  const longest = Math.max(bmp.width, bmp.height);
  if (longest > MAX_SIDE) {
    const k = MAX_SIDE / longest;
    const small = await createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * k), resizeHeight: Math.round(bmp.height * k), resizeQuality: 'high' });
    bmp.close(); bmp = small; resized = true;
  }
  return { bitmap: bmp, width: bmp.width, height: bmp.height, name: file.name, resized, bytes: file.size };
}

export const stemOf = (name: string) => name.replace(/\.[^.]*$/, '') || 'image';

export const toBlob = (c: HTMLCanvasElement | OffscreenCanvas, type = 'image/png', q = 0.92): Promise<Blob> =>
  new Promise((ok, no) => {
    if ('convertToBlob' in c) c.convertToBlob({ type, quality: q }).then(ok, no);
    else c.toBlob(b => (b ? ok(b) : no(new Error('The browser could not make the image.'))), type, q);
  });

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const kbOf = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** JPEG no bigger than maxBytes: try quality from high to low, then shrink the picture a little and try again. */
export async function jpegUnder(src: HTMLCanvasElement, maxBytes: number): Promise<{ blob: Blob; canvas: HTMLCanvasElement; quality: number; scaled: boolean } | null> {
  let canvas = src, scaled = false;
  for (let round = 0; round < 8; round++) {
    let lo = 0.05, hi = 0.95, best: Blob | null = null, bestQ = 0;
    for (let i = 0; i < 8; i++) {
      const q = (lo + hi) / 2;
      const b = await toBlob(canvas, 'image/jpeg', q);
      if (b.size <= maxBytes) { best = b; bestQ = q; lo = q; } else hi = q;
    }
    if (best) return { blob: best, canvas, quality: bestQ, scaled };
    const next = makeCanvas(canvas.width * 0.85, canvas.height * 0.85);
    next.getContext('2d')!.drawImage(canvas, 0, 0, next.width, next.height);
    canvas = next; scaled = true;
    if (canvas.width < 16 || canvas.height < 16) return null;
  }
  return null;
}

// ---------- DPI metadata (no re-encoding) ----------
export type DpiInfo = { kind: 'jpeg' | 'png'; dpi: number | null };

export async function readBytes(f: Blob) { return new Uint8Array(await f.arrayBuffer()); }

const crcTable = (() => { const t: number[] = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export const crc32 = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export function kindOf(b: Uint8Array): 'jpeg' | 'png' | null {
  if (b[0] === 0xff && b[1] === 0xd8) return 'jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  return null;
}

export function readDpi(b: Uint8Array): number | null {
  const k = kindOf(b);
  if (k === 'png') {
    for (let p = 8; p + 8 < b.length;) {
      const len = ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0;
      const type = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]);
      if (type === 'pHYs') { const x = ((b[p + 8] << 24) | (b[p + 9] << 16) | (b[p + 10] << 8) | b[p + 11]) >>> 0; return b[p + 16] === 1 ? Math.round(x * 0.0254) : null; }
      if (type === 'IDAT') return null;
      p += 12 + len;
    }
    return null;
  }
  if (k === 'jpeg') {
    if (b[2] === 0xff && b[3] === 0xe0 && String.fromCharCode(b[6], b[7], b[8], b[9]) === 'JFIF') {
      const units = b[13], x = (b[14] << 8) | b[15];
      return units === 1 ? x : units === 2 ? Math.round(x * 2.54) : null;
    }
  }
  return null;
}

/** Set the print resolution tag. Pixels are untouched. Returns new bytes. */
export function writeDpi(b: Uint8Array, dpi: number): Uint8Array {
  const k = kindOf(b);
  if (k === 'png') {
    const ppm = Math.round(dpi / 0.0254);
    const chunk = new Uint8Array(21);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9); chunk.set([0x70, 0x48, 0x59, 0x73], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));
    const parts: Uint8Array[] = [b.subarray(0, 8)];
    let p = 8, done = false;
    while (p + 8 <= b.length) {
      const len = ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0;
      const type = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]);
      const end = p + 12 + len;
      if (type === 'pHYs') { p = end; continue; } // drop the old one
      parts.push(b.subarray(p, end));
      if (type === 'IHDR' && !done) { parts.push(chunk); done = true; }
      p = end;
    }
    return concat(parts);
  }
  if (k === 'jpeg') {
    const jfif = new Uint8Array([0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, (dpi >> 8) & 255, dpi & 255, (dpi >> 8) & 255, dpi & 255, 0, 0]);
    if (b[2] === 0xff && b[3] === 0xe0 && String.fromCharCode(b[6], b[7], b[8], b[9]) === 'JFIF') {
      const out = b.slice(); // same length: just change units and density
      out[11] = 1; out[12] = 1; out[13] = 1; out[14] = jfif[12]; out[15] = jfif[13]; out[16] = jfif[14]; out[17] = jfif[15];
      return out;
    }
    return concat([b.subarray(0, 2), jfif, b.subarray(2)]);
  }
  throw new Error('Only JPEG and PNG files carry a DPI tag here.');
}

function concat(parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
export const withDpi = (blob: Blob, dpi: number) => readBytes(blob).then(b => new Blob([writeDpi(b, dpi) as BlobPart], { type: blob.type }));

/** Drag position inside a canvas, in canvas pixels. */
export function pointerPos(e: { clientX: number; clientY: number }, c: HTMLCanvasElement) {
  const r = c.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
}
