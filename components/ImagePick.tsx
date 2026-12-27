'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { loadImage, kbOf, type Loaded } from '@/lib/imageTools';

/** One picture slot: choose, drop or paste. Keeps the decoded bitmap and a readable error. */
export function useImage() {
  const [img, setImg] = useState<Loaded | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const cur = useRef<Loaded | null>(null);
  const pick = useCallback(async (files: FileList | File[] | null | undefined) => {
    const f = files?.[0];
    if (!f) return;
    setBusy(true); setError('');
    try {
      const l = await loadImage(f);
      cur.current?.bitmap.close();
      cur.current = l; setImg(l);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not open this file.'); }
    setBusy(false);
  }, []);
  const clear = () => { cur.current?.bitmap.close(); cur.current = null; setImg(null); setError(''); };
  useEffect(() => () => cur.current?.bitmap.close(), []);
  return { img, error, busy, pick, clear };
}

export function PhotoDrop({ slot, label = 'Choose, drop or paste a photo', accept = 'image/*', note }: { slot: ReturnType<typeof useImage>; label?: string; accept?: string; note?: string }) {
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => { const f = [...(e.clipboardData?.files ?? [])].filter(x => x.type.startsWith('image/')); if (f.length) slot.pick(f); };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [slot]);
  return (
    <div>
      <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); slot.pick(e.dataTransfer.files); }}>
        {slot.busy ? 'Opening…' : slot.img ? `${slot.img.name} · ${slot.img.width}×${slot.img.height} px · ${kbOf(slot.img.bytes)} (choose another)` : label}
        <input type="file" accept={accept} onChange={e => { slot.pick(e.target.files); e.target.value = ''; }} />
        {note && !slot.img && <small>{note}</small>}
      </label>
      {slot.error && <p className="hint err" role="alert">{slot.error}</p>}
      {slot.img?.resized && <p className="hint">This photo is very large, so it was reduced to fit {Math.max(slot.img.width, slot.img.height)} px on its longest side before editing.</p>}
    </div>
  );
}
