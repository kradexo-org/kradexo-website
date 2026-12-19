'use client';
import { useState } from 'react';
import * as A from '@/lib/aes';

type Dir = 'enc' | 'dec';
type OutEnc = 'base64' | 'hex';
const ENCS: [A.Enc, string][] = [['utf8', 'UTF-8 text'], ['hex', 'Hex'], ['base64', 'Base64']];
const MAX_FILE = 200 * 1024 * 1024;

type SecretProps = { id: string; label: string; value: string; enc: A.Enc; onValue: (v: string) => void; onEnc: (v: A.Enc) => void; placeholder: string; status: string; bad: boolean; good: boolean; action: React.ReactNode; disabled?: boolean };

// Full-width box that wraps, so a pasted 64-character key is visible whole
function Secret({ id, label, value, enc, onValue, onEnc, placeholder, status, bad, good, action, disabled }: SecretProps) {
  return (
    <div className="aes-secret wide">
      <div className="aes-secret-head">
        <label htmlFor={id}>{label}</label>
        <div className="aes-seg" role="group" aria-label={`${label} encoding`}>
          {ENCS.map(([v, l]) => <button key={v} type="button" aria-pressed={enc === v} onClick={() => onEnc(v)}>{v === 'utf8' ? 'Text' : l}</button>)}
        </div>
      </div>
      <textarea id={id} rows={2} value={value} disabled={disabled} placeholder={placeholder} spellCheck={false} autoComplete="off" autoCapitalize="off"
        onChange={e => onValue(e.target.value.replace(/[\r\n]+/g, enc === 'utf8' ? '' : ' '))}
        onKeyDown={e => e.key === 'Enter' && e.preventDefault()} />
      <div className="aes-secret-foot">
        <small className={bad ? 'aes-warn' : good ? 'aes-ok' : undefined}>{good ? '✓ ' : ''}{status}</small>
        {action}
      </div>
    </div>
  );
}

const byteCount = (s: string, enc: A.Enc) => { try { return A.decode(s, enc).length; } catch { return null; } };

export function AesTool() {
  const [dir, setDir] = useState<Dir>('enc');
  const [source, setSource] = useState<'text' | 'file'>('text');
  const [s, setS] = useState<A.Settings>({ mode: 'GCM', bits: 256, padding: 'PKCS7', key: '', keyEnc: 'hex', iv: '', ivEnc: 'hex', ivInOutput: false });
  const [text, setText] = useState('');
  const [cipherEnc, setCipherEnc] = useState<OutEnc>('base64');
  const [plainOut, setPlainOut] = useState<A.Enc>('utf8');
  const [out, setOut] = useState('');
  const [file, setFile] = useState<{ name: string; url: string; size: number } | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const put = <K extends keyof A.Settings>(k: K, v: A.Settings[K]) => setS(o => ({ ...o, [k]: v }));
  const reset = () => { setOut(''); setNote(''); setCopied(false); if (file) URL.revokeObjectURL(file.url); setFile(null); };
  const keyLen = byteCount(s.key, s.keyEnc);
  const ivLen = byteCount(s.iv, s.ivEnc);
  const needIv = s.mode !== 'ECB';

  // Random bytes are rarely valid UTF-8, so text encoding switches to hex
  const genKey = () => setS(o => { const keyEnc = o.keyEnc === 'utf8' ? 'hex' : o.keyEnc; return { ...o, keyEnc, key: A.encode(A.randomBytes(o.bits / 8), keyEnc) }; });
  const genIv = () => setS(o => { const ivEnc = o.ivEnc === 'utf8' ? 'hex' : o.ivEnc; return { ...o, ivEnc, iv: A.encode(A.randomBytes(A.ivLength(o.mode)), ivEnc) }; });

  // A fresh IV for every encryption unless one was typed in
  const settingsForRun = () => {
    if (dir === 'enc' && needIv && !s.iv.trim()) { const iv = A.encode(A.randomBytes(A.ivLength(s.mode)), 'hex'); setS(o => ({ ...o, iv, ivEnc: 'hex' })); return { ...s, iv, ivEnc: 'hex' as A.Enc }; }
    return s;
  };

  const runText = async () => {
    reset();
    setBusy(true);
    try {
      const set = settingsForRun();
      if (dir === 'enc') {
        const { bytes } = await A.encrypt(new TextEncoder().encode(text), set);
        setOut(A.encode(bytes, cipherEnc));
      } else {
        if (!text.trim()) throw new A.AesError('Paste the encrypted text first.');
        const plain = await A.decrypt(A.decode(text, cipherEnc), set);
        setOut(A.encode(plain, plainOut));
      }
    } catch (e) {
      setNote(e instanceof A.AesError ? e.message : 'Something went wrong. Check the settings and try again.');
    }
    setBusy(false);
  };

  const runFile = async (f: File | undefined) => {
    if (!f) return;
    reset();
    if (f.size > MAX_FILE) { setNote('Files up to 200 MB work here; this one is larger.'); return; }
    setBusy(true);
    try {
      const set = settingsForRun();
      const data = new Uint8Array(await f.arrayBuffer());
      const bytes = dir === 'enc' ? (await A.encrypt(data, set)).bytes : await A.decrypt(data, set);
      const name = dir === 'enc' ? `${f.name}.enc` : f.name.replace(/\.enc$/i, '') === f.name ? `decrypted-${f.name}` : f.name.replace(/\.enc$/i, '');
      setFile({ name, size: bytes.length, url: URL.createObjectURL(new Blob([bytes as BlobPart])) });
      if (dir === 'enc' && !set.ivInOutput && needIv) setNote('Keep the key and the IV: you need both to decrypt this file. Or tick "IV at the start" so the file carries its own IV.');
    } catch (e) {
      setNote(e instanceof A.AesError ? e.message : 'Could not read that file.');
    }
    setBusy(false);
  };

  const copy = () => navigator.clipboard?.writeText(out).then(() => setCopied(true), () => {});
  const toDecrypt = () => { setText(out); setDir('dec'); setOut(''); setNote(''); setCopied(false); };
  const pick = (d: Dir) => { setDir(d); reset(); };

  return (
    <div className="tool-box aes">
      <div className="chips" role="group" aria-label="Encrypt or decrypt">
        <button type="button" className="chip" aria-pressed={dir === 'enc'} onClick={() => pick('enc')}>Encrypt</button>
        <button type="button" className="chip" aria-pressed={dir === 'dec'} onClick={() => pick('dec')}>Decrypt</button>
        <span className="aes-gap" />
        <button type="button" className="chip" aria-pressed={source === 'text'} onClick={() => { setSource('text'); reset(); }}>Text</button>
        <button type="button" className="chip" aria-pressed={source === 'file'} onClick={() => { setSource('file'); reset(); }}>File</button>
      </div>

      <div className="fields">
        <label><span>Cipher mode</span>
          <select id="aes-mode" value={s.mode} onChange={e => { put('mode', e.target.value as A.Mode); put('iv', ''); }}>
            <option value="GCM">GCM (recommended)</option><option value="CBC">CBC</option><option value="CTR">CTR</option><option value="ECB">ECB (not secure)</option>
          </select>
        </label>
        <label><span>Key size</span>
          <select id="aes-bits" value={s.bits} onChange={e => put('bits', Number(e.target.value) as A.Bits)}>
            <option value="128">128 bits</option><option value="192">192 bits</option><option value="256">256 bits</option>
          </select>
        </label>
        {A.usesPadding(s.mode) && (
          <label><span>Padding</span>
            <select id="aes-padding" value={s.padding} onChange={e => put('padding', e.target.value as A.Padding)}>
              <option value="PKCS7">PKCS5 / PKCS7</option><option value="none">NoPadding</option>
            </select>
          </label>
        )}
        <Secret id="aes-key" label="Secret key" value={s.key} enc={s.keyEnc} onValue={v => put('key', v)} onEnc={v => put('keyEnc', v)}
          placeholder={`Paste a ${s.bits}-bit key (${s.bits / 8} bytes) or generate one`}
          status={keyLen === null ? `Not valid ${s.keyEnc === 'hex' ? 'hex' : 'Base64'}` : `${keyLen} of ${s.bits / 8} bytes`}
          bad={keyLen === null || (!!s.key && keyLen !== s.bits / 8)} good={keyLen === s.bits / 8}
          action={<button type="button" className="chip" onClick={genKey}>Generate key</button>} />
        {needIv && (
          <Secret id="aes-iv" label="IV (initialization vector)" value={s.iv} enc={s.ivEnc} onValue={v => put('iv', v)} onEnc={v => put('ivEnc', v)}
            disabled={dir === 'dec' && s.ivInOutput}
            placeholder={dir === 'dec' && s.ivInOutput ? 'Read from the start of the encrypted data' : dir === 'enc' ? 'Leave empty and a random IV is made' : `Paste the ${A.ivLength(s.mode)}-byte IV used to encrypt`}
            status={`${s.iv && ivLen !== null ? `${ivLen} bytes · ` : s.iv ? `Not valid ${s.ivEnc === 'hex' ? 'hex' : 'Base64'} · ` : ''}${s.mode === 'GCM' ? '12 bytes is standard' : `${s.mode} needs 16 bytes`}`}
            bad={!!s.iv && (ivLen === null || (s.mode !== 'GCM' && ivLen !== 16))} good={!!s.iv && ivLen === A.ivLength(s.mode)}
            action={dir === 'enc' ? <button type="button" className="chip" onClick={genIv}>Generate IV</button> : null} />
        )}
        {needIv && <label className="tick wide"><input type="checkbox" checked={s.ivInOutput} onChange={e => put('ivInOutput', e.target.checked)} />IV at the start of the encrypted data</label>}
        {source === 'text' && (
          <>
            <label className="wide"><span>{dir === 'enc' ? 'Plain text' : 'Encrypted text'}</span>
              <textarea id="aes-input" rows={6} value={text} onChange={e => setText(e.target.value)} spellCheck={false} />
            </label>
            <label><span>{dir === 'enc' ? 'Output format' : 'Encrypted text is in'}</span>
              <select id="aes-cipher-enc" value={cipherEnc} onChange={e => setCipherEnc(e.target.value as OutEnc)}><option value="base64">Base64</option><option value="hex">Hex</option></select>
            </label>
            {dir === 'dec' && (
              <label><span>Show result as</span>
                <select id="aes-plain-out" value={plainOut} onChange={e => setPlainOut(e.target.value as A.Enc)}>{ENCS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </label>
            )}
          </>
        )}
      </div>

      {s.mode === 'ECB' && <p className="hint aes-warn">ECB encrypts equal blocks to equal output and leaks patterns. Use it only to match an old system.</p>}

      {source === 'text' ? (
        <button type="button" className="tap" onClick={runText} disabled={busy}>{dir === 'enc' ? 'Encrypt' : 'Decrypt'}</button>
      ) : (
        <label className="drop aes-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); runFile(e.dataTransfer.files[0]); }}>
          Choose or drop a file to {dir === 'enc' ? 'encrypt' : 'decrypt'}
          <input type="file" onChange={e => { runFile(e.target.files?.[0]); e.target.value = ''; }} />
          <small>It is read and {dir === 'enc' ? 'encrypted' : 'decrypted'} on this device. Up to 200 MB.</small>
        </label>
      )}

      <div className="result" role="status" aria-live="polite">
        {busy && <p className="hint">Working…</p>}
        {note && <p className="hint">{note}</p>}
        {out && <div className="out"><pre>{out}</pre></div>}
        {file && <dl><div><dt>{file.name} · {Math.max(1, Math.round(file.size / 1024))} KB</dt><dd><a href={file.url} download={file.name}>Download</a></dd></div></dl>}
        {!busy && !note && !out && !file && <p className="hint">{source === 'text' ? 'The result will appear here.' : 'Your file will be ready to download here.'}</p>}
      </div>
      {/* Outside .result so the toolbar's "Copy result" copies only the output */}
      {out && (
        <div className="aes-after">
          <button type="button" className="chip" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
          {dir === 'enc' && <button type="button" className="chip" onClick={toDecrypt}>Send to Decrypt</button>}
          {dir === 'enc' && needIv && !s.ivInOutput && <p className="hint">IV used ({s.ivEnc === 'utf8' ? 'text' : s.ivEnc}): <code>{s.iv}</code>. Keep it with the key to decrypt.</p>}
        </div>
      )}
    </div>
  );
}
