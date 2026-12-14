'use client';
import { useState } from 'react';

type Out = { name: string; url: string; size: number };

export function JpgToPng() {
  const [files, setFiles] = useState<Out[]>([]);
  const [error, setError] = useState('');

  const convert = async (list: FileList | null) => {
    if (!list?.length) return;
    setError('');
    files.forEach(f => URL.revokeObjectURL(f.url));
    const done: Out[] = [];
    for (const file of Array.from(list).slice(0, 20)) {
      try {
        const image = await createImageBitmap(file);
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        image.close();
        const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, 'image/png'));
        if (!blob) throw new Error('empty');
        done.push({ name: file.name.replace(/\.[^.]*$/, '') + '.png', url: URL.createObjectURL(blob), size: blob.size });
      } catch {
        setError(`Could not read ${file.name}. Is it a JPG image?`);
      }
    }
    setFiles(done);
  };

  return (
    <div className="tool-box">
      <label className="drop">Choose JPG photos (up to 20)<input type="file" accept="image/jpeg" multiple onChange={e => convert(e.target.files)} /></label>
      <div className="result" role="status" aria-live="polite">
        {error && <p className="hint">{error}</p>}
        {!files.length && !error && <p className="hint">Your PNG files will appear here.</p>}
        {files.length > 0 && <dl>{files.map(f => <div key={f.url}><dt>{f.name} · {Math.max(1, Math.round(f.size / 1024))} KB</dt><dd><a href={f.url} download={f.name}>Download PNG</a></dd></div>)}</dl>}
      </div>
    </div>
  );
}
