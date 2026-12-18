'use client';
import { useRef, useState } from 'react';
import { zip } from '@/lib/zip';

type Out = { name: string; url: string; blob: Blob };
type Kind = 'JPG' | 'PNG';

const MAX = 100;
const kb = (bytes: number) => Math.max(1, Math.round(bytes / 1024));

function ImageConvert({ from, to }: { from: Kind; to: Kind }) {
  const [files, setFiles] = useState<Out[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const run = useRef(0);
  const made = useRef<Out[]>([]);
  const queue = useRef(Promise.resolve());

  // Har baar chuni hui files pehle wali list mein judti hain
  const addBatch = async (list: File[], id: number) => {
    const picked = list.slice(0, MAX - made.current.length);
    const failed: string[] = [];
    const used = new Set(made.current.map(f => f.name.toLowerCase()));
    for (const [i, file] of picked.entries()) {
      if (id !== run.current) return;
      setBusy(`Converting ${i + 1} of ${picked.length}…`);
      try {
        const image = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d')!;
        if (to === 'JPG') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.drawImage(image, 0, 0);
        image.close();
        const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, to === 'JPG' ? 'image/jpeg' : 'image/png', 0.92));
        if (!blob) throw new Error('empty');
        if (id !== run.current) return;
        const stem = file.name.replace(/\.[^.]*$/, '');
        let name = `${stem}.${to.toLowerCase()}`;
        for (let n = 2; used.has(name.toLowerCase()); n++) name = `${stem}-${n}.${to.toLowerCase()}`;
        used.add(name.toLowerCase());
        made.current.push({ name, blob, url: URL.createObjectURL(blob) });
        setFiles([...made.current]);
      } catch {
        failed.push(file.name);
      }
    }
    setBusy('');
    setNote([
      failed.length ? `Could not read ${failed.join(', ')}. Is it a ${from} image?` : '',
      list.length > picked.length ? `The list holds ${MAX} files. Clear it to add more.` : '',
    ].filter(Boolean).join(' '));
  };

  const convert = (list: FileList | null) => {
    const picked = Array.from(list ?? []); // input khaali karne se pehle copy
    if (!picked.length) return;
    const id = run.current;
    setNote('');
    queue.current = queue.current.then(() => addBatch(picked, id));
  };

  const clear = () => {
    run.current++;
    made.current.forEach(f => URL.revokeObjectURL(f.url));
    made.current = [];
    setFiles([]);
    setNote('');
    setBusy('');
  };

  const downloadAll = async () => {
    const url = URL.createObjectURL(await zip(made.current));
    const a = document.createElement('a');
    a.href = url;
    a.download = `kradexo-${to.toLowerCase()}-files.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="tool-box">
      <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); convert(e.dataTransfer.files); }}>
        Choose or drop {from} images (one or up to {MAX})
        <input type="file" accept={from === 'JPG' ? 'image/jpeg' : 'image/png'} multiple onChange={e => { convert(e.target.files); e.target.value = ''; }} />
        <small>Select several together with Ctrl or Shift (long press on a phone), or add more in another go.</small>
      </label>
      {files.length > 1 && !busy && <button type="button" className="tap" onClick={downloadAll}>Download all<small>{files.length} files in one ZIP</small></button>}
      {files.length > 0 && <button type="button" className="chip" onClick={clear}>Clear list ({files.length})</button>}
      <div className="result" role="status" aria-live="polite">
        {busy && <p className="hint">{busy}</p>}
        {note && <p className="hint">{note}</p>}
        {!files.length && !busy && !note && <p className="hint">Your {to} files will appear here.</p>}
        {files.length > 0 && <dl>{files.map(f => <div key={f.url}><dt>{f.name} · {kb(f.blob.size)} KB</dt><dd><a href={f.url} download={f.name}>Download {to}</a></dd></div>)}</dl>}
      </div>
    </div>
  );
}

export const JpgToPng = () => <ImageConvert from="JPG" to="PNG" />;
export const PngToJpg = () => <ImageConvert from="PNG" to="JPG" />;
