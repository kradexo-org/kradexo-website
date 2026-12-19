import { expect, test } from '@playwright/test';
import * as nodeCrypto from 'node:crypto';
import { decrypt, encrypt, fromHex, toHex, type Bits, type Mode, type Padding, type Settings } from '../lib/aes';

const KEYS: Record<Bits, string> = { 128: '000102030405060708090a0b0c0d0e0f', 192: '000102030405060708090a0b0c0d0e0f1011121314151617', 256: '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f' };
const set = (mode: Mode, bits: Bits, padding: Padding, iv = ''): Settings => ({ mode, bits, padding, key: KEYS[bits], keyEnc: 'hex', iv, ivEnc: 'hex', ivInOutput: false });

test('FIPS-197 block vectors through ECB NoPadding', async () => {
  const pt = fromHex('00112233445566778899aabbccddeeff');
  const want = { 128: '69c4e0d86a7b0430d8cdb78070b4c55a', 192: 'dda97ca4864cdfe06eaf70a0ec0d7191', 256: '8ea2b7ca516745bfeafc49904b496089' };
  for (const bits of [128, 192, 256] as Bits[]) {
    const { bytes } = await encrypt(pt, set('ECB', bits, 'none'));
    expect(toHex(bytes)).toBe(want[bits]);
    expect(toHex(await decrypt(bytes, set('ECB', bits, 'none')))).toBe(toHex(pt));
  }
});

test('every mode, key size and padding matches OpenSSL', async () => {
  for (const len of [0, 5, 16, 33, 100]) {
    const pt = nodeCrypto.randomBytes(len);
    for (const bits of [128, 192, 256] as Bits[]) for (const mode of ['ECB', 'CBC', 'CTR', 'GCM'] as Mode[]) for (const padding of ['PKCS7', 'none'] as Padding[]) {
      if (padding === 'none' && (mode === 'ECB' || mode === 'CBC') && len % 16) continue;
      if (padding === 'none' && (mode === 'CTR' || mode === 'GCM')) continue;
      const iv = mode === 'ECB' ? '' : toHex(nodeCrypto.randomBytes(mode === 'GCM' ? 12 : 16));
      const s = set(mode, bits, padding, iv);
      const { bytes } = await encrypt(new Uint8Array(pt), s);
      const name = `aes-${bits}-${mode.toLowerCase()}`;
      const c = nodeCrypto.createCipheriv(name, Buffer.from(KEYS[bits], 'hex'), iv ? Buffer.from(iv, 'hex') : null) as nodeCrypto.CipherGCM;
      if (mode !== 'CTR' && mode !== 'GCM') c.setAutoPadding(padding === 'PKCS7');
      let want = Buffer.concat([c.update(pt), c.final()]);
      if (mode === 'GCM') want = Buffer.concat([want, c.getAuthTag()]);
      expect(toHex(bytes), `${name} ${padding} ${len}`).toBe(want.toString('hex'));
      expect(toHex(await decrypt(bytes, s)), `${name} ${padding} ${len} back`).toBe(pt.toString('hex'));
    }
  }
});

test('AES page encrypts, decrypts and catches a wrong key', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/developer/aes-encryption-decryption');
  await page.getByRole('button', { name: 'Generate key' }).click();
  await page.locator('#aes-input').fill('Hello Kradexo');
  await page.locator('.tap').click();
  await expect(page.locator('.aes .out pre')).toHaveText(/^[A-Za-z0-9+/]+=*$/);
  await page.getByRole('button', { name: 'Send to Decrypt' }).click();
  await page.locator('.tap').click();
  await expect(page.locator('.aes .out pre')).toHaveText('Hello Kradexo');
  await page.locator('#aes-key').fill('00'.repeat(32));
  await page.locator('.tap').click();
  await expect(page.locator('.aes .result')).toContainText('wrong key');
  expect(errors).toEqual([]);
});

test('IV in front, UTF-8 keys, tamper detection and clear errors', async () => {
  const s: Settings = { mode: 'GCM', bits: 128, padding: 'PKCS7', key: 'sixteen byte key', keyEnc: 'utf8', iv: '', ivEnc: 'hex', ivInOutput: true };
  s.iv = toHex(nodeCrypto.randomBytes(12));
  const { bytes } = await encrypt(new TextEncoder().encode('hello'), s);
  expect(bytes.length).toBe(12 + 5 + 16);
  expect(new TextDecoder().decode(await decrypt(bytes, { ...s, iv: '' }))).toBe('hello');
  bytes[14] ^= 1;
  await expect(decrypt(bytes, s)).rejects.toThrow(/data was changed/);
  await expect(encrypt(new Uint8Array(1), { ...s, key: 'short' })).rejects.toThrow(/needs exactly 16 bytes/);
  await expect(encrypt(new Uint8Array(1), { ...s, mode: 'CBC', iv: 'abcd', ivInOutput: false })).rejects.toThrow(/IV is 2 bytes/);
  await expect(encrypt(new Uint8Array(5), set('CBC', 128, 'none', '00'.repeat(16)))).rejects.toThrow(/multiple of 16/);
});
