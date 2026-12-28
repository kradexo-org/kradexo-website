'use client';
import { useEffect, useMemo, useState } from 'react';
import * as S from '@/lib/svg';

export type Svg = {
  parsed: S.Parsed; info: S.Info | null;
  /** The SVG with outside images and fonts put inside (same as the code when it links to nothing). */
  full: string; embedded: string[]; failed: string[]; embedding: boolean;
  missing: string[];
  /** False until the page runs in the browser. */
  ready: boolean;
};

/** Reads the code once for every tab: checks it, and embeds outside images and fonts in the background. */
export function useSvg(code: string): Svg {
  // The SVG is read in the browser only; while the page is built on the server it shows a placeholder
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const parsed = useMemo<S.Parsed>(() => (mounted ? S.parse(code) : { ok: false, problem: { message: 'Loading the SVG tools…' } }), [code, mounted]);
  const info = useMemo(() => (parsed.ok ? S.info(parsed.svg, code) : null), [parsed, code]);
  const [emb, setEmb] = useState<{ for: string; result: S.Embedded } | null>(null);
  const needs = !!info?.outside.length;

  useEffect(() => {
    if (!parsed.ok || !needs) return;
    let live = true;
    const t = setTimeout(() => { S.embed(code).then(result => { if (live) setEmb({ for: code, result }); }); }, 300);
    return () => { live = false; clearTimeout(t); };
  }, [code, parsed.ok, needs]);

  const ready = !needs || emb?.for === code;
  const result = needs && ready ? emb!.result : null;
  const full = result?.code ?? code;
  const missing = useMemo(() => (info && ready ? S.missingFonts(info.fonts, full) : []), [info, full, ready]);
  return { parsed, info, full, embedded: result?.embedded ?? [], failed: result?.failed ?? [], embedding: !ready, missing, ready: mounted };
}

/** An object URL for SVG code, freed when the code changes. */
export function useSvgUrl(code: string | null): string {
  const url = useMemo(() => (code ? URL.createObjectURL(S.svgBlob(code)) : ''), [code]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

export function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function useCopy(): [string, (text: string | Blob, what: string) => void] {
  const [copied, setCopied] = useState('');
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(''), 1800); return () => clearTimeout(t); }, [copied]);
  const copy = (value: string | Blob, what: string) => {
    const done = () => setCopied(what);
    const fail = () => setCopied(`!${what}`);
    if (typeof value === 'string') navigator.clipboard?.writeText(value).then(done, fail) ?? fail();
    else if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) navigator.clipboard.write([new ClipboardItem({ [value.type]: value })]).then(done, fail);
    else fail();
  };
  return [copied, copy];
}
