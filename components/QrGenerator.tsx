'use client';
import { BusinessLinks } from './BusinessLinks';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as Q from '@/lib/qr';
import { zip } from '@/lib/zip';

type Field = { k: string; label: string; type?: 'textarea' | 'email' | 'tel' | 'url' | 'password' | 'select' | 'check'; ph?: string; wide?: boolean; options?: [string, string][] };
const KINDS: [Q.Kind, string, Field[]][] = [
  ['url', 'URL', [{ k: 'url', label: 'Web address', type: 'url', ph: 'https://example.com', wide: true }]],
  ['text', 'Text', [{ k: 'text', label: 'Text', type: 'textarea', ph: 'Any text', wide: true }]],
  ['wifi', 'Wi-Fi', [
    { k: 'ssid', label: 'Network name (SSID)', ph: 'Home WiFi' },
    { k: 'password', label: 'Password', type: 'password' },
    { k: 'auth', label: 'Security', type: 'select', options: [['WPA', 'WPA/WPA2/WPA3'], ['WEP', 'WEP'], ['nopass', 'None (open)']] },
    { k: 'hidden', label: 'Hidden network', type: 'check' },
  ]],
  ['vcard', 'Contact', [
    { k: 'first', label: 'First name' }, { k: 'last', label: 'Last name' },
    { k: 'tel', label: 'Phone', type: 'tel', ph: '+91 98765 43210' }, { k: 'email', label: 'Email', type: 'email' },
    { k: 'org', label: 'Company' }, { k: 'title', label: 'Job title' },
    { k: 'site', label: 'Website', type: 'url' }, { k: 'address', label: 'Address' },
  ]],
  ['email', 'Email', [
    { k: 'to', label: 'To', type: 'email', ph: 'name@example.com', wide: true }, { k: 'subject', label: 'Subject', wide: true },
    { k: 'body', label: 'Message', type: 'textarea', wide: true },
  ]],
  ['sms', 'SMS', [{ k: 'tel', label: 'Phone number', type: 'tel', wide: true }, { k: 'message', label: 'Message', type: 'textarea', wide: true }]],
  ['phone', 'Phone', [{ k: 'tel', label: 'Phone number', type: 'tel', ph: '+91 98765 43210', wide: true }]],
];
const SAMPLE: Partial<Record<Q.Kind, Q.Fields>> = { url: { url: 'https://kradexo.com' }, wifi: { auth: 'WPA' } };
const HISTORY = 'kx-qr-history';
const MAX_BATCH = 500;
const PRIVATE = ['password']; // never kept in history
type Saved = { kind: Q.Kind; fields: Q.Fields; text: string; at: number };

const download = (name: string, blob: Blob) => {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const canvasBlob = (cv: HTMLCanvasElement) => new Promise<Blob>((ok, bad) => cv.toBlob(b => (b ? ok(b) : bad(new Error('png'))), 'image/png'));

/** #abc, abc, #aabbcc or aabbcc to #aabbcc; anything else is null. */
export const parseHex = (s: string): string | null => {
  const m = s.trim().replace(/^#/, '').match(/^([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1];
  return '#' + h.toLowerCase();
};

// Picker plus a hex box, so a brand colour can be typed or pasted exactly
function ColorField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const bad = parseHex(draft) === null;
  return (
    <div className="qr-color">
      <label htmlFor={`${id}-hex`}>{label}</label>
      <div className="qr-color-row">
        <input id={id} type="color" value={value} aria-label={`${label} colour picker`} onChange={e => onChange(e.target.value)} />
        <input id={`${id}-hex`} type="text" value={draft} maxLength={7} spellCheck={false} autoComplete="off" autoCapitalize="off" inputMode="text"
          aria-invalid={bad} placeholder="#000000" className={bad ? 'bad' : undefined}
          onChange={e => { setDraft(e.target.value); const v = parseHex(e.target.value); if (v) onChange(v); }}
          onBlur={() => setDraft(value)} />
      </div>
    </div>
  );
}

export function QrGenerator() {
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [kind, setKind] = useState<Q.Kind>('url');
  const [all, setAll] = useState<Partial<Record<Q.Kind, Q.Fields>>>(SAMPLE);
  const [style, setStyle] = useState<Q.Style>({ size: 512, margin: 4, level: 'M', fg: '#000000', bg: '#ffffff', logo: null, logoScale: 0.22 });
  const [logoDim, setLogoDim] = useState<{ w: number; h: number } | undefined>();
  const [error, setError] = useState('');
  const [check, setCheck] = useState<'ok' | 'bad' | 'wait' | ''>('');
  const [note, setNote] = useState('');
  const [history, setHistory] = useState<Saved[]>([]);
  const [csv, setCsv] = useState('');
  const [batch, setBatch] = useState<{ name: string; text: string; url?: string; error?: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const styleBox = useRef<HTMLDetailsElement>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fields = all[kind] ?? {};
  const text = useMemo(() => Q.payload(kind, fields), [kind, fields]);
  const put = (k: string, v: string) => setAll(o => ({ ...o, [kind]: { ...(o[kind] ?? {}), [k]: v } }));
  const css = <K extends keyof Q.Style>(k: K, v: Q.Style[K]) => setStyle(o => ({ ...o, [k]: v }));
  const say = (t: string) => { setNote(t); clearTimeout(noteTimer.current); noteTimer.current = setTimeout(() => setNote(''), 3000); };
  const ratio = Q.contrast(style.fg, style.bg);
  const canShare = typeof navigator !== 'undefined' && 'canShare' in navigator;

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem(HISTORY) ?? '[]')); } catch {}
    // On phones the style options start closed so the code stays near the form
    if (matchMedia('(max-width: 760px)').matches && styleBox.current) styleBox.current.open = false;
  }, []);

  // Redraw, then read the code back to prove it scans
  useEffect(() => {
    let live = true;
    const cv = canvas.current;
    if (!cv) return;
    setError('');
    if (!text) { setCheck(''); cv.width = cv.height = 0; return; }
    setCheck('wait');
    const t = setTimeout(async () => {
      try {
        await Q.drawCanvas(cv, text, style);
        const read = await Q.decode(cv);
        if (live) setCheck(read === text ? 'ok' : 'bad');
      } catch (e) {
        if (!live) return;
        cv.width = cv.height = 0;
        setCheck('');
        setError(e instanceof Q.QrError ? e.message : 'Could not draw this code.');
      }
    }, 120);
    return () => { live = false; clearTimeout(t); };
  }, [text, style]);

  const remember = () => {
    if (!text) return;
    const keep = Object.fromEntries(Object.entries(fields).filter(([k]) => !PRIVATE.includes(k)));
    const next = [{ kind, fields: keep, text: PRIVATE.some(k => fields[k]) ? Q.payload(kind, keep) : text, at: Date.now() }, ...history.filter(h => !(h.kind === kind && JSON.stringify(h.fields) === JSON.stringify(keep)))].slice(0, 20);
    setHistory(next);
    try { localStorage.setItem(HISTORY, JSON.stringify(next)); } catch {}
  };
  const name = () => Q.slug(kind === 'wifi' ? `wifi-${fields.ssid ?? ''}` : kind === 'vcard' ? `${fields.first ?? ''} ${fields.last ?? ''}` : text) || 'qr-code';

  const savePng = async () => { if (!canvas.current) return; download(`${name()}.png`, await canvasBlob(canvas.current)); remember(); };
  const saveSvg = () => { download(`${name()}.svg`, new Blob([Q.svg(text, style, logoDim)], { type: 'image/svg+xml' })); remember(); };
  const savePdf = async () => { download(`${name()}.pdf`, await Q.pdf(text, style)); remember(); };
  const copyImage = async () => {
    if (!canvas.current) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': canvasBlob(canvas.current) })]);
      say('Image copied.'); remember();
    } catch { say('This browser cannot copy images. Use Download PNG.'); }
  };
  const share = async () => {
    if (!canvas.current) return;
    const file = new File([await canvasBlob(canvas.current)], `${name()}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'QR code' }).catch(() => {}); remember(); }
    else say('Sharing files is not supported here. Use Download PNG.');
  };

  const pickLogo = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { say('Choose an image file for the logo.'); return; }
    if (f.size > 2 * 1024 * 1024) { say('Logos up to 2 MB work here.'); return; }
    const r = new FileReader();
    r.onload = async () => {
      const src = String(r.result);
      try { const img = await Q.loadImage(src); setLogoDim({ w: img.width, h: img.height }); } catch { say('That image could not be read.'); return; }
      setStyle(o => ({ ...o, logo: src, level: 'H' }));
      say('Error correction set to H so the code still scans under the logo.');
    };
    r.readAsDataURL(f);
  };

  const restore = (h: Saved) => { setMode('single'); setKind(h.kind); setAll(o => ({ ...o, [h.kind]: h.fields })); };
  const clearHistory = () => { setHistory([]); try { localStorage.removeItem(HISTORY); } catch {} };

  const runBatch = async () => {
    const items = Q.batchItems(csv);
    if (!items.length) { say('Add at least one line.'); return; }
    if (items.length > MAX_BATCH) { say(`Up to ${MAX_BATCH} codes at a time; you have ${items.length}.`); return; }
    setBusy(true);
    batch.forEach(b => b.url && URL.revokeObjectURL(b.url));
    const cv = document.createElement('canvas');
    const out: typeof batch = [];
    for (const it of items) {
      try { await Q.drawCanvas(cv, it.text, { ...style, size: 256 }); out.push({ ...it, url: URL.createObjectURL(await canvasBlob(cv)) }); }
      catch (e) { out.push({ ...it, error: e instanceof Q.QrError ? e.message : 'Could not draw this one.' }); }
    }
    setBatch(out);
    setBusy(false);
  };
  const zipBatch = async (fmt: 'png' | 'svg') => {
    setBusy(true);
    const cv = document.createElement('canvas');
    const files: { name: string; blob: Blob }[] = [];
    for (const b of batch) {
      if (b.error) continue;
      if (fmt === 'svg') files.push({ name: `${b.name}.svg`, blob: new Blob([Q.svg(b.text, style, logoDim)], { type: 'image/svg+xml' }) });
      else { await Q.drawCanvas(cv, b.text, style); files.push({ name: `${b.name}.png`, blob: await canvasBlob(cv) }); }
    }
    download(`qr-codes-${fmt}.zip`, await zip(files));
    setBusy(false);
  };
  const loadCsv = async (f: File | undefined) => { if (f) setCsv(await f.text()); };

  const ok = !!text && !error;

  return (
    <div className="tool-box qr">
      <div className="chips" role="group" aria-label="One code or many">
        <button type="button" className="chip" aria-pressed={mode === 'single'} onClick={() => setMode('single')}>Single</button>
        <button type="button" className="chip" aria-pressed={mode === 'batch'} onClick={() => setMode('batch')}>Batch from CSV</button>
      </div>

      <div className="qr-grid">
        <div className="qr-form">
          {mode === 'single' ? (
            <>
              <div className="qr-kinds" role="tablist" aria-label="What to encode">
                {KINDS.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={kind === k} className="chip" onClick={() => setKind(k)}>{label}</button>)}
              </div>
              <div className="fields">
                {KINDS.find(x => x[0] === kind)![2].map(f => {
                  const id = `qr-${kind}-${f.k}`;
                  if (f.type === 'check') return (
                    <label key={id} className="tick"><input id={id} name={id} type="checkbox" checked={fields[f.k] === '1'} onChange={e => put(f.k, e.target.checked ? '1' : '0')} /> {f.label}</label>
                  );
                  return (
                    <label key={id} className={f.wide || f.type === 'textarea' ? 'wide' : undefined}><span>{f.label}</span>
                      {f.type === 'textarea' ? <textarea id={id} rows={3} value={fields[f.k] ?? ''} placeholder={f.ph} onChange={e => put(f.k, e.target.value)} />
                        : f.type === 'select' ? <select id={id} value={fields[f.k] ?? f.options![0][0]} onChange={e => put(f.k, e.target.value)}>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                        : <input id={id} type={f.type === 'password' ? 'text' : f.type ?? 'text'} value={fields[f.k] ?? ''} placeholder={f.ph} autoComplete="off" spellCheck={false} onChange={e => put(f.k, e.target.value)} />}
                    </label>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="qr-batch">
              <label className="wide"><span>One code per line: content, then an optional file name</span>
                <textarea id="qr-csv" rows={7} value={csv} spellCheck={false} placeholder={'https://kradexo.com,home\nhttps://kradexo.com/business,business\nTable 4 menu'} onChange={e => setCsv(e.target.value)} />
              </label>
              <div className="qr-row">
                <label className="chip qr-file">Open CSV<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden onChange={e => { loadCsv(e.target.files?.[0]); e.target.value = ''; }} /></label>
                <button type="button" className="chip qr-main" onClick={runBatch} disabled={busy || !csv.trim()}>{busy ? 'Working…' : 'Make codes'}</button>
              </div>
            </div>
          )}

          <details className="qr-style" ref={styleBox} open>
            <summary>Size, colours and logo</summary>
            <div className="fields">
              <label><span>Size: {style.size} px</span><input id="qr-size" type="range" min={128} max={2048} step={32} value={style.size} onChange={e => css('size', +e.target.value)} /></label>
              <label><span>Quiet zone (modules)</span><input id="qr-margin" type="number" min={0} max={16} value={style.margin} onChange={e => css('margin', Math.max(0, Math.min(16, +e.target.value || 0)))} /></label>
              <label><span>Error correction</span>
                <select id="qr-level" value={style.level} onChange={e => css('level', e.target.value as Q.Level)}>
                  <option value="L">L: 7% (smallest code)</option><option value="M">M: 15% (default)</option><option value="Q">Q: 25%</option><option value="H">H: 30% (for logos)</option>
                </select>
              </label>
              <div className="qr-colors">
                <ColorField id="qr-fg" label="Code" value={style.fg} onChange={v => css('fg', v)} />
                <ColorField id="qr-bg" label="Background" value={style.bg} onChange={v => css('bg', v)} />
                <button type="button" className="chip" onClick={() => setStyle(o => ({ ...o, fg: o.bg, bg: o.fg }))} aria-label="Swap colours" title="Swap colours">⇄</button>
              </div>
              <div className="qr-logo wide">
                <span>Logo in the centre</span>
                <div className="qr-row">
                  <label className="chip qr-file">{style.logo ? 'Change logo' : 'Add logo'}<input type="file" accept="image/*" hidden onChange={e => { pickLogo(e.target.files?.[0]); e.target.value = ''; }} /></label>
                  {style.logo && <>
                    <label className="qr-inline">Size<input id="qr-logo-scale" type="range" min={0.12} max={0.3} step={0.02} value={style.logoScale} onChange={e => css('logoScale', +e.target.value)} /></label>
                    <button type="button" className="chip" onClick={() => { css('logo', null); setLogoDim(undefined); }}>Remove</button>
                  </>}
                </div>
              </div>
            </div>
            {ratio < 3 && <p className="qr-warn">The colours are too close ({ratio.toFixed(1)}:1). Many phones will not read it.</p>}
            {ratio >= 3 && Q.inverted(style.fg, style.bg) && <p className="qr-warn">Light code on a dark background: some older scanners cannot read it.</p>}
          </details>
        </div>

        <div className="result qr-out" aria-live="polite">
          {mode === 'single' ? (
            <>
              <div className="qr-stage" style={{ background: ok ? style.bg : undefined }}>
                <canvas ref={canvas} id="qr-canvas" role="img" aria-label={ok ? `QR code for ${text.slice(0, 80)}` : 'No QR code yet'} hidden={!ok} />
                {!ok && <p className="qr-empty">{error || 'Fill in the form and the code appears here.'}</p>}
              </div>
              {ok && <p className={`qr-check qr-${check}`} id="qr-check">
                {check === 'ok' ? '✓ Scan test passed: the code reads back exactly.' : check === 'bad' ? 'Scan test failed. Raise the contrast, shrink the logo or use level H.' : 'Checking…'}
              </p>}
              {ok && <pre className="qr-text">{text}</pre>}
            </>
          ) : batch.length ? (
            <>
              <p className="qr-check">{batch.filter(b => !b.error).length} of {batch.length} codes ready</p>
              <div className="qr-thumbs">
                {batch.map(b => (
                  <figure key={b.name} className={b.error ? 'bad' : undefined}>
                    {b.url ? <img src={b.url} alt={`QR code for ${b.text}`} width={120} height={120} /> : <div className="qr-x">!</div>}
                    <figcaption title={b.error ?? b.text}>{b.error ? b.error : b.name}</figcaption>
                  </figure>
                ))}
              </div>
            </>
          ) : <p className="qr-empty">Add lines on the left and press Make codes.</p>}
        </div>
      </div>

      <div className="qr-after">
        {mode === 'single' ? <>
          <button type="button" className="chip qr-main" onClick={savePng} disabled={!ok}>Download PNG</button>
          <button type="button" className="chip" onClick={saveSvg} disabled={!ok}>SVG</button>
          <button type="button" className="chip" onClick={savePdf} disabled={!ok}>PDF</button>
          <button type="button" className="chip" onClick={copyImage} disabled={!ok}>Copy image</button>
          {canShare && <button type="button" className="chip" onClick={share} disabled={!ok}>Share</button>}
        </> : <>
          <button type="button" className="chip qr-main" onClick={() => zipBatch('png')} disabled={busy || !batch.some(b => !b.error)}>Download PNGs (ZIP)</button>
          <button type="button" className="chip" onClick={() => zipBatch('svg')} disabled={busy || !batch.some(b => !b.error)}>SVGs (ZIP)</button>
        </>}
        <span className="qr-note" role="status">{note}</span>
      </div>

      {history.length > 0 && (
        <div className="qr-history">
          <div className="qr-row"><h3>Recent codes</h3><button type="button" className="chip" onClick={clearHistory}>Clear</button></div>
          <p className="qr-small">Kept only in this browser. Wi-Fi passwords are never saved.</p>
          <ul>
            {history.map(h => (
              <li key={h.at}><button type="button" onClick={() => restore(h)}>
                <b>{KINDS.find(k => k[0] === h.kind)?.[1]}</b> <span>{h.kind === 'wifi' ? h.fields.ssid : h.text.split('\n').find(l => l.startsWith('FN:'))?.slice(3) ?? h.text}</span>
              </button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}      <BusinessLinks current="qr-code-generator" />

