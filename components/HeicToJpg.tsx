'use client';
import { useRef, useState } from 'react';
import { download, kbOf, makeCanvas, stemOf, toBlob } from '@/lib/imageTools';
import { zip } from '@/lib/zip';

type Out = { name: string; url: string; blob: Blob; w: number; h: number };
const MAX = 100;

type Heif = { HeifDecoder: new () => { decode(b: Uint8Array): HeifImage[] } };
type HeifImage = { get_width(): number; get_height(): number; display(d: ImageData, cb: (r: ImageData | null) => void): void };
let loader: Promise<Heif> | null = null;

// The decoder (libheif, LGPL-3.0) is a separate file in /vendor/libheif and loads only when a browser cannot read HEIC itself.
function loadDecoder(): Promise<Heif> {
  loader ??= new Promise<Heif>((ok, no) => {
    const s = document.createElement('script');
    s.src = '/vendor/libheif/libheif.js';
    s.onload = async () => {
      try {
        const factory = (window as unknown as { libheif: (o: object) => Heif | Promise<Heif> }).libheif;
        const wasmBinary = new Uint8Array(await (await fetch('/vendor/libheif/libheif.wasm')).arrayBuffer());
        const mod = await Promise.resolve(factory({ wasmBinary, locateFile: (f: string) => `/vendor/libheif/${f}` }));
        ok(mod as Heif);
      } catch (e) { no(e); }
    };
    s.onerror = () => no(new Error('The HEIC reader could not be loaded. Check your connection and try again.'));
    document.head.appendChild(s);
  });
  return loader;
}

async function decode(file: File): Promise<ImageBitmap> {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* not supported natively, use the decoder */ }
  const lib = await loadDecoder();
  const imgs = new lib.HeifDecoder().decode(new Uint8Array(await file.arrayBuffer()));
  if (!imgs?.length) throw new Error('empty');
  const im = imgs[0], w = im.get_width(), h = im.get_height();
  const c = makeCanvas(w, h), g = c.getContext('2d')!;
  const data = g.createImageData(w, h);
  const done = await new Promise<ImageData | null>(r => im.display(data, r));
  if (!done) throw new Error('decode failed');
  g.putImageData(done, 0, 0);
  return createImageBitmap(c);
}

export function HeicToJpg() {
  const [files, setFiles] = useState<Out[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [q, setQ] = useState(90);
  const [kind, setKind] = useState<'jpg' | 'png'>('jpg');
  const made = useRef<Out[]>([]);
  const queue = useRef(Promise.resolve());

  const run = async (list: File[]) => {
    const picked = list.slice(0, MAX - made.current.length), bad: string[] = [];
    const used = new Set(made.current.map(f => f.name.toLowerCase()));
    for (const [i, f] of picked.entries()) {
      setBusy(`Converting ${i + 1} of ${picked.length}…`);
      try {
        const bmp = await decode(f);
        const c = makeCanvas(bmp.width, bmp.height), g = c.getContext('2d')!;
        if (kind === 'jpg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
        g.drawImage(bmp, 0, 0); bmp.close();
        const blob = await toBlob(c, kind === 'jpg' ? 'image/jpeg' : 'image/png', q / 100);
        let name = `${stemOf(f.name)}.${kind}`;
        for (let n = 2; used.has(name.toLowerCase()); n++) name = `${stemOf(f.name)}-${n}.${kind}`;
        used.add(name.toLowerCase());
        made.current.push({ name, blob, url: URL.createObjectURL(blob), w: c.width, h: c.height });
        setFiles([...made.current]);
      } catch { bad.push(f.name); }
    }
    setBusy('');
    setNote([bad.length ? `Could not read ${bad.join(', ')}. Is it a HEIC or HEIF photo, and not damaged?` : '', list.length > picked.length ? `The list holds ${MAX} files. Clear it to add more.` : ''].filter(Boolean).join(' '));
  };
  const add = (l: FileList | null) => { const p = [...(l ?? [])]; if (!p.length) return; setNote(''); queue.current = queue.current.then(() => run(p)); };
  const clear = () => { made.current.forEach(f => URL.revokeObjectURL(f.url)); made.current = []; setFiles([]); setNote(''); };
  const all = async () => download(await zip(made.current), `kradexo-${kind}-files.zip`);

  return (
    <div className="tool-box">
      <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files); }}>
        Choose or drop HEIC / HEIF photos (one or up to {MAX})
        <input type="file" accept=".heic,.heif,image/heic,image/heif" multiple onChange={e => { add(e.target.files); e.target.value = ''; }} />
        <small>iPhone photos. They are converted on your device and never uploaded. The first conversion may take a moment while the decoder loads.</small>
      </label>
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>Save as</span><select value={kind} onChange={e => setKind(e.target.value as 'jpg' | 'png')}><option value="jpg">JPG (smaller)</option><option value="png">PNG (lossless)</option></select></label>
        {kind === 'jpg' && <label><span>JPG quality ({q}%)</span><input type="range" min={50} max={100} value={q} onChange={e => setQ(Number(e.target.value))} /></label>}
      </div>
      {files.length > 1 && !busy && <div className="row"><button type="button" className="tap" onClick={all}>Download all<small>{files.length} files in one ZIP</small></button></div>}
      {files.length > 0 && <button type="button" className="chip" onClick={clear}>Clear list ({files.length})</button>}
      <div className="result" role="status" aria-live="polite">
        {busy && <p className="hint">{busy}</p>}
        {note && <p className="hint err">{note}</p>}
        {!files.length && !busy && !note && <p className="hint">Your {kind.toUpperCase()} files will appear here.</p>}
        {files.length > 0 && <dl>{files.map(f => <div key={f.url}><dt>{f.name} · {f.w}×{f.h} px · {kbOf(f.blob.size)}</dt><dd><a href={f.url} download={f.name}>Download</a></dd></div>)}</dl>}
      </div>
      <p className="hint">The HEIC decoder is libheif, a free library under the LGPL-3.0 licence. Its files and licence text are served from <a href="/vendor/libheif/LICENSE-libheif.txt">/vendor/libheif</a>.</p>
    </div>
  );
}
