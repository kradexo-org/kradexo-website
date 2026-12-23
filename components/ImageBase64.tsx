'use client';
import { useEffect, useRef, useState } from 'react';
import * as B from '@/lib/b64img';

type Img = { name: string; mime: string; size: number; b64: string; url: string; w: number; h: number };

// Image ki chaudai-oonchai; SVG bhi isi se padh leta hai
const measure = (url: string) => new Promise<[number, number]>(ok => {
  const i = new Image();
  i.onload = () => ok([i.naturalWidth, i.naturalHeight]);
  i.onerror = () => ok([0, 0]);
  i.src = url;
});

export function ImageBase64() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [img, setImg] = useState<Img | null>(null);
  const [error, setError] = useState('');
  const [format, setFormat] = useState<B.Format>('url');
  const [text, setText] = useState('');
  const [copied, setCopied] = useState('');
  const urls = useRef<string[]>([]);
  const job = useRef(0);

  const show = async (name: string, mime: string, data: Uint8Array, b64: string, id: number, sniffed = true) => {
    const url = URL.createObjectURL(new Blob([data as BlobPart], { type: mime }));
    urls.current.push(url);
    const [w, h] = await measure(url);
    if (id !== job.current) return;
    // Type only from the file name: trust it only if the browser can draw it
    if (!sniffed && !w) { setImg(null); setError(`${name} does not look like an image. Use PNG, JPG, GIF, WebP, SVG, ICO, BMP or AVIF.`); return; }
    setImg({ name, mime, size: data.length, b64, url, w, h });
    setError('');
  };

  const open = async (file: File | null | undefined) => {
    if (!file) return;
    const id = ++job.current;
    setCopied('');
    if (file.size > B.MAX_IMAGE) { setImg(null); setError(`${file.name} is ${B.bytes(file.size)}. The limit is 10 MB, and images that big are far too large to inline anyway.`); return; }
    const data = new Uint8Array(await file.arrayBuffer());
    const sniffed = B.sniff(data);
    const mime = sniffed ?? (file.type.startsWith('image/') ? file.type : '');
    if (id !== job.current) return;
    if (!mime) { setImg(null); setError(`${file.name} does not look like an image. Use PNG, JPG, GIF, WebP, SVG, ICO, BMP or AVIF.`); return; }
    await show(file.name, mime, data, B.encode(data), id, !!sniffed);
  };

  const paste = (value: string) => {
    setText(value);
    setCopied('');
    const id = ++job.current;
    if (!value.trim()) { setImg(null); setError(''); return; }
    const d = B.decode(value);
    if ('error' in d) { setImg(null); setError(d.error); return; }
    show(`image.${B.EXT[d.mime] ?? 'img'}`, d.mime, d.data, d.b64, id);
  };

  const pick = (m: typeof mode) => { if (m === mode) return; job.current++; setMode(m); setImg(null); setError(''); setText(''); setCopied(''); };

  // Ctrl/⌘ + V se screenshot seedha
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (mode !== 'encode') return;
      const file = [...(e.clipboardData?.files ?? [])].find(f => f.type.startsWith('image/'));
      if (file) { e.preventDefault(); open(file); }
    };
    addEventListener('paste', onPaste);
    return () => removeEventListener('paste', onPaste);
  });
  useEffect(() => () => urls.current.forEach(u => URL.revokeObjectURL(u)), []);

  const out = img ? B.snippet(format, img.mime, img.b64, img.name, img.w, img.h) : '';
  const copy = (value: string, what: string) => navigator.clipboard?.writeText(value).then(() => setCopied(what), () => setCopied(''));
  const saveText = () => {
    const url = URL.createObjectURL(new Blob([out], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = `${img!.name.replace(/\.[^.]+$/, '')}-base64.txt`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const urlLen = img ? `data:${img.mime};base64,`.length + img.b64.length : 0;

  return (
    <div className="tool-box ft">
      <div className="ft-seg" role="group" aria-label="Direction">
        <button type="button" aria-pressed={mode === 'encode'} onClick={() => pick('encode')}>Image → Base64</button>
        <button type="button" aria-pressed={mode === 'decode'} onClick={() => pick('decode')}>Base64 → Image</button>
      </div>

      {mode === 'encode' ? (
        <label className="drop ft-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); open(e.dataTransfer.files[0]); }}>
          Choose, drop or paste an image
          <input id="b64-file" type="file" accept="image/*,.svg,.ico,.avif" onChange={e => { open(e.target.files?.[0]); e.target.value = ''; }} />
          <small>PNG, JPG, GIF, WebP, SVG, ICO, BMP or AVIF, up to 10 MB. Paste a screenshot with Ctrl or ⌘ + V.</small>
        </label>
      ) : (
        <label className="ft-wide">
          <span>Base64 or data URL</span>
          <textarea id="b64-in" rows={6} value={text} spellCheck={false} autoComplete="off" autoCapitalize="off" aria-invalid={!!error}
            placeholder="data:image/png;base64,iVBORw0KGgo… or just iVBORw0KGgo…" onChange={e => paste(e.target.value)} />
        </label>
      )}

      <div className="result" role="status" aria-live="polite">
        {error ? <p className="hint ft-error">{error}</p> : !img ? (
          <p className="hint">{mode === 'encode' ? 'Your image and its Base64 code will appear here.' : 'Paste Base64 above to see the image and download it.'}</p>
        ) : (
          <div className="ft-split">
            <div className="ft-preview"><img src={img.url} alt="Preview" /></div>
            <dl>
              <div><dt>Type</dt><dd>{B.EXT[img.mime]?.toUpperCase() ?? img.mime}</dd></div>
              {img.w > 0 && <div><dt>Size in pixels</dt><dd>{img.w} × {img.h}</dd></div>}
              <div><dt>{mode === 'encode' ? 'File size' : 'Image size'}</dt><dd>{B.bytes(img.size)}</dd></div>
              <div><dt>As a data URL</dt><dd>{B.bytes(urlLen)} (+{Math.round((urlLen / img.size - 1) * 100)}%)</dd></div>
            </dl>
          </div>
        )}
      </div>

      {img && urlLen > B.INLINE_WARN && mode === 'encode' && (
        <p className="ft-warn">This is over 100 KB as Base64. Inlining it makes your HTML or CSS slower to load; a normal image file is usually better at this size.</p>
      )}

      {img && mode === 'encode' && (
        <div className="ft-out">
          <div className="ft-seg ft-formats" role="group" aria-label="Output format">
            {B.FORMATS.map(([v, l]) => <button key={v} type="button" aria-pressed={format === v} onClick={() => { setFormat(v); setCopied(''); }}>{l}</button>)}
          </div>
          <textarea id="b64-out" readOnly rows={6} value={out} spellCheck={false} aria-label="Base64 output" onFocus={e => e.target.select()} />
          <div className="chips">
            <button type="button" className="chip ft-main" onClick={() => copy(out, format)}>{copied === format ? 'Copied' : 'Copy'}</button>
            <button type="button" className="chip" onClick={saveText}>Download .txt</button>
            <span className="ft-muted">{out.length.toLocaleString('en-IN')} characters</span>
          </div>
        </div>
      )}

      {img && mode === 'decode' && (
        <div className="chips">
          <a className="chip ft-main" href={img.url} download={img.name}>Download {B.EXT[img.mime]?.toUpperCase() ?? 'image'}</a>
          <button type="button" className="chip" onClick={() => copy(`data:${img.mime};base64,${img.b64}`, 'url')}>{copied === 'url' ? 'Copied' : 'Copy as data URL'}</button>
        </div>
      )}
    </div>
  );
}
