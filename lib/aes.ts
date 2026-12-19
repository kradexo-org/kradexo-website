// AES in the browser. Web Crypto where it can (fast, for big files); a small JS AES for what it lacks: ECB, NoPadding and 192-bit keys.
export type Mode = 'ECB' | 'CBC' | 'CTR' | 'GCM';
export type Bits = 128 | 192 | 256;
export type Enc = 'utf8' | 'hex' | 'base64';
export type Padding = 'PKCS7' | 'none';
export type Settings = { mode: Mode; bits: Bits; padding: Padding; key: string; keyEnc: Enc; iv: string; ivEnc: Enc; ivInOutput: boolean };

export class AesError extends Error {}

export const ivLength = (mode: Mode) => (mode === 'GCM' ? 12 : mode === 'ECB' ? 0 : 16);
export const usesPadding = (mode: Mode) => mode === 'ECB' || mode === 'CBC';

const clean = (s: string) => s.replace(/\s+/g, '');

export function toHex(b: Uint8Array) {
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

export function fromHex(s: string) {
  const h = clean(s).replace(/^0x/i, '');
  if (h.length % 2 || /[^0-9a-f]/i.test(h)) throw new AesError('That is not valid hex.');
  return Uint8Array.from(h.match(/../g) ?? [], x => parseInt(x, 16));
}

export function toBase64(b: Uint8Array) {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

export function fromBase64(s: string) {
  const t = clean(s).replace(/-/g, '+').replace(/_/g, '/');
  if (/[^A-Za-z0-9+/=]/.test(t)) throw new AesError('That is not valid Base64.');
  try {
    return Uint8Array.from(atob(t.padEnd(Math.ceil(t.length / 4) * 4, '=')), c => c.charCodeAt(0));
  } catch {
    throw new AesError('That is not valid Base64.');
  }
}

export const decode = (s: string, enc: Enc) => (enc === 'utf8' ? new TextEncoder().encode(s) : enc === 'hex' ? fromHex(s) : fromBase64(s));
export const encode = (b: Uint8Array, enc: Enc) => (enc === 'utf8' ? new TextDecoder().decode(b) : enc === 'hex' ? toHex(b) : toBase64(b));
export const randomBytes = (n: number) => crypto.getRandomValues(new Uint8Array(n));

// ---- AES block cipher (FIPS-197) ----
const SBOX = new Uint8Array(256);
const INV = new Uint8Array(256);
{
  let p = 1, q = 1;
  do {
    p ^= (p << 1) ^ (p & 0x80 ? 0x1b : 0);
    p &= 0xff;
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 0xff;
    if (q & 0x80) q ^= 0x09;
    const x = q ^ ((q << 1) | (q >> 7)) ^ ((q << 2) | (q >> 6)) ^ ((q << 3) | (q >> 5)) ^ ((q << 4) | (q >> 4));
    SBOX[p] = (x ^ 0x63) & 0xff;
  } while (p !== 1);
  SBOX[0] = 0x63;
  for (let i = 0; i < 256; i++) INV[SBOX[i]] = i;
}
const xt = (a: number) => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff;
const mul = (a: number, b: number) => { let r = 0; while (b) { if (b & 1) r ^= a; a = xt(a); b >>= 1; } return r; };

function expand(key: Uint8Array) {
  const nk = key.length / 4, rounds = nk + 6, w = new Uint8Array(16 * (rounds + 1));
  w.set(key);
  let rcon = 1;
  for (let i = nk; i < 4 * (rounds + 1); i++) {
    let t = w.slice(4 * (i - 1), 4 * i);
    if (i % nk === 0) { t = Uint8Array.of(SBOX[t[1]] ^ rcon, SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]); rcon = xt(rcon); }
    else if (nk > 6 && i % nk === 4) t = t.map(b => SBOX[b]);
    for (let j = 0; j < 4; j++) w[4 * i + j] = w[4 * (i - nk) + j] ^ t[j];
  }
  return { w, rounds };
}
type Ks = ReturnType<typeof expand>;

function encBlock({ w, rounds }: Ks, b: Uint8Array) {
  const s = b.slice();
  for (let i = 0; i < 16; i++) s[i] ^= w[i];
  for (let r = 1; r <= rounds; r++) {
    const t = new Uint8Array(16);
    for (let c = 0; c < 4; c++) for (let row = 0; row < 4; row++) t[4 * c + row] = SBOX[s[4 * ((c + row) % 4) + row]];
    if (r < rounds) for (let c = 0; c < 4; c++) {
      const [a0, a1, a2, a3] = t.subarray(4 * c, 4 * c + 4);
      t[4 * c] = xt(a0) ^ xt(a1) ^ a1 ^ a2 ^ a3;
      t[4 * c + 1] = a0 ^ xt(a1) ^ xt(a2) ^ a2 ^ a3;
      t[4 * c + 2] = a0 ^ a1 ^ xt(a2) ^ xt(a3) ^ a3;
      t[4 * c + 3] = xt(a0) ^ a0 ^ a1 ^ a2 ^ xt(a3);
    }
    for (let i = 0; i < 16; i++) s[i] = t[i] ^ w[16 * r + i];
  }
  return s;
}

function decBlock({ w, rounds }: Ks, b: Uint8Array) {
  const s = b.slice();
  for (let i = 0; i < 16; i++) s[i] ^= w[16 * rounds + i];
  for (let r = rounds - 1; r >= 0; r--) {
    const t = new Uint8Array(16);
    for (let c = 0; c < 4; c++) for (let row = 0; row < 4; row++) t[4 * ((c + row) % 4) + row] = INV[s[4 * c + row]];
    for (let i = 0; i < 16; i++) t[i] ^= w[16 * r + i];
    if (r > 0) for (let c = 0; c < 4; c++) {
      const [a0, a1, a2, a3] = t.slice(4 * c, 4 * c + 4);
      t[4 * c] = mul(a0, 14) ^ mul(a1, 11) ^ mul(a2, 13) ^ mul(a3, 9);
      t[4 * c + 1] = mul(a0, 9) ^ mul(a1, 14) ^ mul(a2, 11) ^ mul(a3, 13);
      t[4 * c + 2] = mul(a0, 13) ^ mul(a1, 9) ^ mul(a2, 14) ^ mul(a3, 11);
      t[4 * c + 3] = mul(a0, 11) ^ mul(a1, 13) ^ mul(a2, 9) ^ mul(a3, 14);
    }
    s.set(t);
  }
  return s;
}

const xor = (a: Uint8Array, b: Uint8Array) => a.map((x, i) => x ^ b[i]);
const inc32 = (c: Uint8Array) => { const n = c.slice(); for (let i = 15; i >= 12 && ++n[i] === 256; i--) n[i] = 0; return n; };
const inc64 = (c: Uint8Array) => { const n = c.slice(); for (let i = 15; i >= 8 && ++n[i] === 256; i--) n[i] = 0; return n; };

function ctrJs(ks: Ks, counter: Uint8Array, data: Uint8Array, step: (c: Uint8Array) => Uint8Array) {
  const out = new Uint8Array(data.length);
  let c = counter;
  for (let i = 0; i < data.length; i += 16) {
    const k = encBlock(ks, c);
    for (let j = 0; j < 16 && i + j < data.length; j++) out[i + j] = data[i + j] ^ k[j];
    c = step(c);
  }
  return out;
}

function ghash(h: Uint8Array, aad: Uint8Array, ct: Uint8Array) {
  const H = BigInt('0x' + toHex(h)), R = 0xe1n << 120n;
  const mulH = (x: bigint) => {
    let z = 0n, v = H;
    for (let i = 127; i >= 0; i--) { if ((x >> BigInt(i)) & 1n) z ^= v; v = v & 1n ? (v >> 1n) ^ R : v >> 1n; }
    return z;
  };
  let y = 0n;
  const feed = (d: Uint8Array) => { for (let i = 0; i < d.length; i += 16) { const blk = new Uint8Array(16); blk.set(d.subarray(i, i + 16)); y = mulH(y ^ BigInt('0x' + toHex(blk))); } };
  feed(aad); feed(ct);
  y = mulH(y ^ ((BigInt(aad.length * 8) << 64n) | BigInt(ct.length * 8)));
  return fromHex(y.toString(16).padStart(32, '0'));
}

function gcmJs(ks: Ks, iv: Uint8Array, data: Uint8Array, decrypting: boolean) {
  const h = encBlock(ks, new Uint8Array(16));
  let j0: Uint8Array;
  if (iv.length === 12) { j0 = new Uint8Array(16); j0.set(iv); j0[15] = 1; } else j0 = ghash(h, new Uint8Array(0), iv);
  const ct = decrypting ? data.subarray(0, data.length - 16) : ctrJs(ks, inc32(j0), data, inc32);
  const tag = xor(encBlock(ks, j0), ghash(h, new Uint8Array(0), ct));
  if (!decrypting) return concat(ct, tag);
  if (tag.some((b, i) => b !== data[data.length - 16 + i])) throw new AesError('Could not decrypt: wrong key, wrong IV, or the data was changed.');
  return ctrJs(ks, inc32(j0), ct, inc32);
}

const pad = (d: Uint8Array) => { const n = 16 - (d.length % 16); return concat(d, new Uint8Array(n).fill(n)); };
function unpad(d: Uint8Array) {
  const n = d[d.length - 1];
  if (!d.length || n < 1 || n > 16 || d.subarray(d.length - n).some(b => b !== n)) throw new AesError('Could not decrypt: wrong key, wrong IV, or wrong padding.');
  return d.subarray(0, d.length - n);
}

export function concat(...parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

function blocksJs(ks: Ks, mode: 'ECB' | 'CBC', iv: Uint8Array, data: Uint8Array, decrypting: boolean) {
  if (data.length % 16) throw new AesError(decrypting ? 'The ciphertext is not a whole number of 16-byte blocks. Check the output format and that it was copied in full.' : `With NoPadding the input must be a multiple of 16 bytes; it is ${data.length}.`);
  const out = new Uint8Array(data.length);
  let prev = iv;
  for (let i = 0; i < data.length; i += 16) {
    const blk = data.subarray(i, i + 16);
    if (decrypting) { const p = decBlock(ks, blk); out.set(mode === 'CBC' ? xor(p, prev) : p, i); prev = blk; }
    else { const c = encBlock(ks, mode === 'CBC' ? xor(blk, prev) : blk); out.set(c, i); prev = c; }
  }
  return out;
}

// ---- Settings to bytes ----
function keyBytes(s: Settings) {
  if (!s.key) throw new AesError('Enter a secret key.');
  const k = decode(s.key, s.keyEnc);
  if (k.length !== s.bits / 8) throw new AesError(`The key is ${k.length} bytes. AES-${s.bits} needs exactly ${s.bits / 8} bytes${s.keyEnc === 'utf8' ? ` (${s.bits / 8} plain characters)` : ''}.`);
  return k;
}

function ivBytes(s: Settings, given?: Uint8Array) {
  if (s.mode === 'ECB') return new Uint8Array(0);
  const iv = given ?? (s.iv ? decode(s.iv, s.ivEnc) : null);
  if (!iv) throw new AesError('Enter an IV, or press Generate IV.');
  if (s.mode !== 'GCM' && iv.length !== 16) throw new AesError(`The IV is ${iv.length} bytes. ${s.mode} needs exactly 16 bytes.`);
  if (s.mode === 'GCM' && !iv.length) throw new AesError('GCM needs an IV (12 bytes is usual).');
  return iv;
}

// Web Crypto has no AES-192 in Chrome, no ECB and no CBC without padding
const native = (s: Settings) => s.bits !== 192 && s.mode !== 'ECB' && !(s.mode === 'CBC' && s.padding === 'none');

async function run(s: Settings, key: Uint8Array, iv: Uint8Array, data: Uint8Array, decrypting: boolean) {
  if (native(s)) {
    const buf = (x: Uint8Array) => x as Uint8Array<ArrayBuffer>;
    const algo = s.mode === 'CTR' ? { name: 'AES-CTR', counter: buf(iv), length: 64 } : { name: `AES-${s.mode}`, iv: buf(iv) };
    const k = await crypto.subtle.importKey('raw', buf(key), { name: `AES-${s.mode}` }, false, [decrypting ? 'decrypt' : 'encrypt']);
    try {
      return new Uint8Array(await (decrypting ? crypto.subtle.decrypt(algo, k, buf(data)) : crypto.subtle.encrypt(algo, k, buf(data))));
    } catch {
      throw new AesError(s.mode === 'GCM' ? 'Could not decrypt: wrong key, wrong IV, or the data was changed.' : 'Could not decrypt: wrong key, wrong IV, or wrong padding.');
    }
  }
  const ks = expand(key);
  if (s.mode === 'GCM') {
    if (decrypting && data.length < 16) throw new AesError('GCM output is at least 16 bytes (the tag).');
    return gcmJs(ks, iv, data, decrypting);
  }
  if (s.mode === 'CTR') return ctrJs(ks, iv, data, inc64);
  const padded = s.padding === 'PKCS7';
  const out = blocksJs(ks, s.mode, iv, decrypting || !padded ? data : pad(data), decrypting);
  return decrypting && padded ? unpad(out) : out;
}

/** Encrypts; returns the ciphertext (with the IV in front when ivInOutput is on) and the IV used. */
export async function encrypt(data: Uint8Array, s: Settings) {
  const key = keyBytes(s);
  const iv = ivBytes(s);
  const ct = await run(s, key, iv, data, false);
  return { bytes: s.ivInOutput ? concat(iv, ct) : ct, iv };
}

export async function decrypt(data: Uint8Array, s: Settings) {
  const key = keyBytes(s);
  let iv: Uint8Array;
  if (s.ivInOutput && s.mode !== 'ECB') {
    const n = s.mode === 'GCM' ? 12 : 16;
    if (data.length <= n) throw new AesError(`Expected the ${n}-byte IV at the start, but the data is only ${data.length} bytes.`);
    iv = data.subarray(0, n);
    data = data.subarray(n);
  } else iv = ivBytes(s);
  return run(s, key, iv, data, true);
}
