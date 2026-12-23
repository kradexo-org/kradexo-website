'use client';
import { useEffect, useRef, useState } from 'react';
import * as K from '@/lib/color';
import { contrast } from '@/lib/tools/calc';

const RECENT = 'kx-color-recent';
const DEFAULT = '#2563eb';
const load = (): string[] => { try { const v = JSON.parse(localStorage.getItem(RECENT) ?? '[]'); return Array.isArray(v) ? v.filter(x => K.fromHex(x)).slice(0, 12) : []; } catch { return []; } };
const grade = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large text' : 'Fails');

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };

// Ek format ki line: likho ya chipkao, sahi ho to rang badal jata hai
function Row({ f, label, color, onPick }: { f: K.Format; label: string; color: K.RGB; onPick: (c: K.RGB) => void }) {
  const text = K.format(color, f);
  const [draft, setDraft] = useState(text);
  const [copied, setCopied] = useState(false);
  const editing = useRef(false);
  useEffect(() => { if (!editing.current) setDraft(text); setCopied(false); }, [text]);
  const bad = K.parse(draft, f) === null;
  return (
    <div className="cp-row">
      <label htmlFor={`cp-${f}`}>{label}</label>
      <input id={`cp-${f}`} type="text" value={draft} spellCheck={false} autoComplete="off" autoCapitalize="off" aria-invalid={bad}
        onFocus={() => { editing.current = true; }} onBlur={() => { editing.current = false; setDraft(text); }}
        onChange={e => { setDraft(e.target.value); const c = K.parse(e.target.value, f); if (c) onPick(c); }} />
      <button type="button" className="chip" aria-label={`Copy ${label}`} onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy'}</button>
    </div>
  );
}

const Swatch = ({ hex, onPick, current }: { hex: string; onPick: (h: string) => void; current?: boolean }) => (
  <button type="button" className="cp-swatch" style={{ background: hex }} aria-label={hex} title={hex} aria-current={current || undefined} onClick={() => onPick(hex)} />
);

export function ColorPicker() {
  const [color, setColor] = useState<K.RGB>(K.fromHex(DEFAULT)!);
  const [recent, setRecent] = useState<string[]>([]);
  const [dropper, setDropper] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const loupe = useRef<HTMLCanvasElement>(null);
  const hex = K.toHex(color);
  const touched = useRef(false);
  const choose = (c: K.RGB) => { touched.current = true; setColor(c); };

  useEffect(() => {
    const fromLink = K.fromHex(new URLSearchParams(location.hash.slice(1)).get('c') ?? '');
    if (fromLink) setColor(fromLink);
    setRecent(load());
    setDropper('EyeDropper' in window);
  }, []);

  // Rang thodi der tik jaye tabhi "Recent" mein jude
  useEffect(() => {
    if (!touched.current) return;
    const t = setTimeout(() => setRecent(old => {
      if (old[0] === hex) return old;
      const next = [hex, ...old.filter(h => h !== hex)].slice(0, 12);
      try { localStorage.setItem(RECENT, JSON.stringify(next)); } catch {}
      return next;
    }), 900);
    return () => clearTimeout(t);
  }, [hex]);

  const pickHex = (h: string) => { const c = K.fromHex(h); if (c) choose(c); };

  const fromScreen = async () => {
    try { const r = await new (window as unknown as { EyeDropper: EyeDropperCtor }).EyeDropper().open(); pickHex(r.sRGBHex); }
    catch { /* Esc se band kiya */ }
  };

  const openImage = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setNote(`${file.name} is not an image.`); return; }
    setNote('');
    setImage(old => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(file); });
  };

  useEffect(() => {
    if (!image || !canvas.current) return;
    const img = new Image();
    img.onload = () => {
      const cv = canvas.current!;
      const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
      cv.width = Math.max(1, Math.round(img.naturalWidth * scale));
      cv.height = Math.max(1, Math.round(img.naturalHeight * scale));
      cv.getContext('2d', { willReadFrequently: true })!.drawImage(img, 0, 0, cv.width, cv.height);
    };
    img.onerror = () => { setNote('This image could not be opened.'); setImage(null); };
    img.src = image;
  }, [image]);
  useEffect(() => () => { if (image) URL.revokeObjectURL(image); }, [image]);

  // Canvas par kis pixel par hain, aur uske aas-paas ka zoom
  const at = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = e.currentTarget, box = cv.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * cv.width), y = Math.floor(((e.clientY - box.top) / box.height) * cv.height);
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    const [r, g, b] = ctx.getImageData(Math.min(x, cv.width - 1), Math.min(y, cv.height - 1), 1, 1).data;
    const l = loupe.current;
    if (l) {
      const lc = l.getContext('2d')!;
      lc.imageSmoothingEnabled = false;
      lc.clearRect(0, 0, l.width, l.height);
      lc.drawImage(cv, x - 5, y - 5, 11, 11, 0, 0, l.width, l.height);
      lc.strokeStyle = K.textOn({ r, g, b });
      lc.lineWidth = 2;
      lc.strokeRect(l.width / 2 - 5, l.height / 2 - 5, 10, 10);
    }
    return K.toHex({ r, g, b });
  };

  const [copiedLink, setCopiedLink] = useState(false);
  const copyLink = () => {
    const url = `${location.origin}${location.pathname}#c=${hex.slice(1)}`;
    history.replaceState(null, '', url);
    navigator.clipboard?.writeText(url).then(() => { setCopiedLink(true); setTimeout(() => setCopiedLink(false), 1500); }, () => {});
  };

  const onWhite = contrast(hex, '#ffffff')!, onBlack = contrast(hex, '#000000')!;
  const name = K.nearestName(color);
  const ink = onWhite >= onBlack ? '#ffffff' : '#000000';

  return (
    <div className="tool-box ft cp">
      <div className="cp-top">
        <label className="cp-big" style={{ background: hex, color: ink }}>
          <input type="color" value={hex} aria-label="Colour picker" onChange={e => pickHex(e.target.value)} />
          <span>{hex}</span>
          <small>Click to change</small>
        </label>
        <div className="cp-rows">
          {K.FORMATS.map(([f, label]) => <Row key={f} f={f} label={label} color={color} onPick={choose} />)}
        </div>
      </div>

      <div className="chips cp-actions">
        {dropper && <button type="button" className="chip ft-main" onClick={fromScreen}>Pick from screen</button>}
        <label className="chip cp-file">Pick from an image<input type="file" accept="image/*" onChange={e => { openImage(e.target.files?.[0]); e.target.value = ''; }} /></label>
        <button type="button" className="chip" onClick={() => choose(K.hslToRgb(Math.random() * 360, 55 + Math.random() * 35, 35 + Math.random() * 30))}>Random</button>
        <button type="button" className="chip" onClick={copyLink}>{copiedLink ? 'Link copied' : 'Copy link'}</button>
      </div>
      {note && <p className="hint ft-error">{note}</p>}

      {image && (
        <div className="cp-image">
          <canvas ref={canvas} aria-label="Click the image to pick a colour" role="img"
            onPointerMove={e => setHover(at(e))} onPointerLeave={() => setHover(null)} onClick={e => pickHex(at(e as unknown as React.PointerEvent<HTMLCanvasElement>))} />
          <div className="cp-loupe">
            <canvas ref={loupe} width={110} height={110} aria-hidden="true" />
            <span>{hover ?? 'Point at the image'}</span>
            {hover && <i style={{ background: hover }} />}
            <button type="button" className="chip" onClick={() => setImage(null)}>Close image</button>
          </div>
        </div>
      )}

      <div className="result" role="status" aria-live="polite">
        <dl>
          <div><dt>Colour name</dt><dd>{name.exact ? name.name : `Close to ${name.name}`}</dd></div>
          <div><dt>Contrast with white text</dt><dd>{onWhite.toFixed(2)} : 1 · {grade(onWhite)}</dd></div>
          <div><dt>Contrast with black text</dt><dd>{onBlack.toFixed(2)} : 1 · {grade(onBlack)}</dd></div>
        </dl>
        <div className="cp-samples">
          <p style={{ background: hex, color: '#fff' }}>White text on it</p>
          <p style={{ background: hex, color: '#000' }}>Black text on it</p>
        </div>
      </div>

      <section className="cp-set" aria-label="Shades">
        <h3>Lighter and darker</h3>
        <div className="cp-swatches cp-shades">{K.shades(color).map((h, i) => <Swatch key={i} hex={h} current={i === 5} onPick={pickHex} />)}</div>
      </section>
      <section className="cp-set" aria-label="Colour sets">
        <h3>Colours that go together</h3>
        {K.harmonies(color).map(([label, list]) => (
          <div key={label} className="cp-harmony"><span>{label}</span><div className="cp-swatches">{list.map((h, i) => <Swatch key={i} hex={h} onPick={pickHex} />)}</div></div>
        ))}
      </section>
      {recent.length > 0 && (
        <section className="cp-set" aria-label="Recent colours">
          <h3>Recent <button type="button" className="cp-clear" onClick={() => { setRecent([]); try { localStorage.removeItem(RECENT); } catch {} }}>Clear</button></h3>
          <div className="cp-swatches">{recent.map(h => <Swatch key={h} hex={h} onPick={pickHex} />)}</div>
        </section>
      )}
    </div>
  );
}
