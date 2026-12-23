'use client';
import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import * as P from '@/lib/pdf';

export type Loaded = { name: string; size: number; data: Uint8Array; pages: number };

const THUMB_LIMIT = 500; // isse lambi PDF mein baaki pages sirf number se dikhte hain

/** One PDF at a time: opens it, then draws page thumbnails in the background, a few at a time. */
export function usePdf(maxBytes = 100 * P.MB, withThumbs = true) {
  const [file, setFile] = useState<Loaded | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const doc = useRef<PDFDocumentProxy | null>(null);
  const urls = useRef<string[]>([]);
  const run = useRef(0);

  const drop = () => {
    run.current++;
    if (doc.current) P.close(doc.current);
    doc.current = null;
    urls.current.forEach(u => URL.revokeObjectURL(u));
    urls.current = [];
    setThumbs([]);
  };

  const load = async (f: File | null | undefined) => {
    if (!f) return;
    drop();
    const id = run.current;
    setError('');
    setFile(null);
    if (!P.isPdf(f)) { setError(`${f.name} is not a PDF.`); return; }
    if (f.size > maxBytes) { setError(`${f.name} is ${P.bytes(f.size)}. The limit is ${Math.round(maxBytes / P.MB)} MB.`); return; }
    setLoading(true);
    try {
      const data = new Uint8Array(await f.arrayBuffer());
      const d = await P.open(data, f.name);
      if (id !== run.current) { P.close(d); return; }
      doc.current = d;
      setFile({ name: f.name, size: f.size, data, pages: d.numPages });
      setLoading(false);
      if (!withThumbs) return;
      const made: string[] = [];
      for (let p = 1; p <= Math.min(d.numPages, THUMB_LIMIT); p++) {
        const url = await P.thumb(d, p, 110).catch(() => '');
        if (id !== run.current) { if (url) URL.revokeObjectURL(url); return; }
        if (url) urls.current.push(url);
        made.push(url);
        if (p % 4 === 0 || p === d.numPages) setThumbs([...made]);
      }
      setThumbs([...made]);
    } catch (e) {
      if (id !== run.current) return;
      setError(e instanceof P.PdfError ? e.message : `${f.name} could not be read.`);
      setLoading(false);
    }
  };

  const reset = () => { drop(); setFile(null); setError(''); setLoading(false); };

  useEffect(() => () => drop(), []);

  return { file, thumbs, error, loading, load, reset, doc };
}
