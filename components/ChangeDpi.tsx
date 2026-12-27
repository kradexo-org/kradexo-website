'use client';
import { useState } from 'react';
import { download, kbOf, kindOf, loadImage, readBytes, readDpi, stemOf, toBlob, makeCanvas, writeDpi } from '@/lib/imageTools';
import { zip } from '@/lib/zip';

type Row = { name: string; blob: Blob; ext: string; w: number; h: number; was: number | null; converted: boolean; size: number; out?: Blob };
const PRESETS = [72, 96, 150, 200, 300, 600];

export function ChangeDpi() {
  const [rows, setRows] = useState<Row[]>([]);
  const [dpi, setDpi] = useState('300');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const d = Math.min(2400, Math.max(1, Number(dpi) || 300));

  const add = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true); setErr('');
    const bad: string[] = [], next: Row[] = [];
    for (const f of [...list].slice(0, 50)) {
      try {
        let blob: Blob = f, ext = '', converted = false;
        const bytes = await readBytes(f);
        const k = kindOf(bytes);
        const im = await loadImage(f); // size, and proves the file opens
        let w = im.width, h = im.height;
        if (k) ext = k === 'jpeg' ? 'jpg' : 'png';
        else { // WebP, GIF, BMP... are re-saved losslessly as PNG, because only JPEG and PNG carry a DPI tag here
          const c = makeCanvas(im.width, im.height); c.getContext('2d')!.drawImage(im.bitmap, 0, 0);
          blob = await toBlob(c, 'image/png'); ext = 'png'; converted = true;
        }
        if (!converted && im.resized) { const c = await createImageBitmap(f, { imageOrientation: 'none' }); w = c.width; h = c.height; c.close(); }
        im.bitmap.close();
        next.push({ name: f.name, blob, ext, w, h, was: readDpi(await readBytes(blob)), converted, size: blob.size });
      } catch { bad.push(f.name); }
    }
    setRows(r => [...r, ...next]);
    if (bad.length) setErr(`Could not open: ${bad.join(', ')}. Only picture files work here.`);
    if ((list.length ?? 0) > 50) setErr(e => `${e} Only the first 50 files were taken.`.trim());
    setBusy(false);
  };

  const tagged = async (r: Row) => new Blob([writeDpi(await readBytes(r.blob), d) as BlobPart], { type: r.ext === 'jpg' ? 'image/jpeg' : 'image/png' });
  const nameOf = (r: Row) => `${stemOf(r.name)}-${d}dpi.${r.ext}`;
  const one = async (r: Row) => download(await tagged(r), nameOf(r));
  const all = async () => {
    const files = [];
    for (const r of rows) files.push({ name: nameOf(r), blob: await tagged(r) });
    download(await zip(files), `kradexo-${d}dpi.zip`);
  };

  return (
    <div className="tool-box">
      <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files); }}>
        {busy ? 'Reading…' : 'Choose or drop JPG or PNG pictures (one or many)'}
        <input type="file" accept="image/*" multiple onChange={e => { add(e.target.files); e.target.value = ''; }} />
        <small>The pixels are not touched. Only the print-resolution tag changes.</small>
      </label>
      {err && <p className="hint err" role="alert">{err}</p>}
      <div className="fields sm" style={{ marginTop: 14 }}>
        <label><span>New DPI</span><input inputMode="numeric" value={dpi} onChange={e => setDpi(e.target.value.replace(/\D/g, ''))} /></label>
        <div><span className="muted" style={{ fontWeight: 600, fontSize: '.9rem' }}>Quick pick</span><div className="chips" style={{ marginTop: 6 }}>{PRESETS.map(p => <button key={p} type="button" className="chip" aria-pressed={d === p} onClick={() => setDpi(String(p))}>{p}</button>)}</div></div>
      </div>
      <p className="hint"><b>DPI does not add detail.</b> A 600 × 400 px picture is still 600 × 400 px at 300 DPI; it will just print 2 × 1.33 inches. To print bigger without getting soft, you need more pixels, not a bigger DPI number.</p>
      {rows.length > 0 && (
        <div className="result">
          <dl>{rows.map((r, i) => (
            <div key={r.name + i}>
              <dt>{r.name}<br /><small>{r.w}×{r.h} px · {kbOf(r.size)} · now {r.was ? `${r.was} DPI` : 'no DPI set'}{r.converted ? ' · saved as PNG' : ''}<br />At {d} DPI it prints {(r.w / d).toFixed(2)} × {(r.h / d).toFixed(2)} in ({((r.w / d) * 2.54).toFixed(1)} × {((r.h / d) * 2.54).toFixed(1)} cm)</small></dt>
              <dd><button type="button" className="btn2" onClick={() => one(r)}>Download</button></dd>
            </div>))}</dl>
          <div className="row">
            {rows.length > 1 && <button type="button" className="tap" onClick={all}>Download all (ZIP)</button>}
            <button type="button" className="btn2" onClick={() => setRows([])}>Clear list</button>
          </div>
        </div>
      )}
    </div>
  );
}
