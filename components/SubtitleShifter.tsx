'use client';
import { useMemo, useRef, useState } from 'react';
import { decode, fmt, parse, parseOffset, transform, twoPoint, write } from '@/lib/subtitle';
import { download } from '@/lib/imageTools';

const ENCODINGS: [string, string][] = [['auto', 'Detect (UTF-8, UTF-16 or Windows-1252)'], ['utf-8', 'UTF-8 (Hindi, Unicode)'], ['utf-16le', 'UTF-16 little-endian'], ['utf-16be', 'UTF-16 big-endian'], ['windows-1252', 'Windows-1252 (Western Europe)'], ['iso-8859-1', 'ISO-8859-1 (Latin-1)'], ['windows-1251', 'Windows-1251 (Cyrillic)'], ['windows-1256', 'Windows-1256 (Arabic)'], ['windows-1250', 'Windows-1250 (Central Europe)'], ['shift_jis', 'Shift JIS (Japanese)'], ['gbk', 'GBK (Chinese)'], ['euc-kr', 'EUC-KR (Korean)']];

export function SubtitleShifter() {
  const [buf, setBuf] = useState<ArrayBuffer | null>(null);
  const [name, setName] = useState('subtitles.srt');
  const [pasted, setPasted] = useState('');
  const [enc, setEnc] = useState('auto');
  const [mode, setMode] = useState<'shift' | 'sync'>('shift');
  const [shift, setShift] = useState('0');
  const [i1, setI1] = useState('1'), [t1, setT1] = useState('');
  const [i2, setI2] = useState(''), [t2, setT2] = useState('');
  const [fmtOut, setFmtOut] = useState<'same' | 'srt' | 'vtt'>('same');
  const [bom, setBom] = useState(false);
  const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const src = useMemo(() => (buf ? decode(buf, enc) : pasted.trim() ? { text: pasted, used: 'pasted text' } : null), [buf, enc, pasted]);
  const doc = useMemo(() => (src ? parse(src.text) : null), [src]);
  const n = doc?.cues.length ?? 0;
  const j = i2 === '' ? n : Math.floor(Number(i2));

  const plan = useMemo(() => {
    if (!doc || !n) return { a: 1, b: 0, msg: '' };
    if (mode === 'shift') { const s = parseOffset(shift); return s === null ? { a: 1, b: 0, msg: 'Type the shift in seconds, like 2.5 or -1.2.' } : { a: 1, b: s, msg: '' }; }
    const A = parseOffset(t1), B = parseOffset(t2);
    if (A === null || B === null) return { a: 1, b: 0, msg: 'Type the correct time for both lines (for example 0:01:23.5).' };
    const i = Math.floor(Number(i1));
    if (!(i >= 1 && i <= n) || !(j >= 1 && j <= n)) return { a: 1, b: 0, msg: `Line numbers must be between 1 and ${n}.` };
    const f = twoPoint(doc, i - 1, A, j - 1, B);
    return f ? { ...f, msg: '' } : { a: 1, b: 0, msg: 'Pick two different lines that start at different times.' };
  }, [doc, n, mode, shift, t1, t2, i1, j]);

  const out = useMemo(() => (doc ? transform(doc, plan.a, plan.b) : null), [doc, plan]);
  const kind = !doc ? 'srt' : fmtOut === 'same' ? doc.kind : fmtOut;

  const open = async (f?: File) => {
    if (!f) return;
    if (f.size > 8_000_000) { setErr('This file is larger than 8 MB. Subtitle files are usually under 200 KB.'); return; }
    setErr(''); setBuf(await f.arrayBuffer()); setName(f.name);
  };
  const save = () => {
    if (!doc || !out) return;
    const text = write(doc, out.cues, kind);
    const stem = name.replace(/\.(srt|vtt|txt)$/i, '');
    download(new Blob([bom ? '\uFEFF' : '', text], { type: 'text/plain;charset=utf-8' }), `${stem}.shifted.${kind}`);
  };
  const show = (list: { start: number; end: number; text: string }[]) => list.slice(0, 6).map((c, i) => <li key={i}><code>{fmt(c.start, kind)} → {fmt(c.end, kind)}</code> {c.text.split('\n')[0]}</li>);

  return (
    <div className="tool-box">
      <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); open(e.dataTransfer.files[0]); }}>
        Choose or drop an .srt or .vtt file
        <input ref={input} type="file" accept=".srt,.vtt,.txt,text/vtt,text/plain" onChange={e => { open(e.target.files?.[0]); e.target.value = ''; }} />
        <small>The file is read in your browser and never uploaded.</small>
      </label>
      <details style={{ marginTop: 8 }}><summary>Or paste subtitle text</summary><textarea rows={6} value={pasted} onChange={e => { setPasted(e.target.value); setBuf(null); }} spellCheck={false} style={{ width: '100%' }} /></details>
      {err && <p className="hint err" role="alert">{err}</p>}
      {doc && (
        <>
          <p className="hint" role="status">{n} subtitle{n === 1 ? '' : 's'} found, read as {src!.used}. {doc.problems.length > 0 && `${doc.problems.length} block${doc.problems.length > 1 ? 's' : ''} could not be read.`}</p>
          {doc.problems.slice(0, 3).map(p => <p key={p} className="hint err">{p}</p>)}
          <div className="fields sm">
            <label><span>Text encoding of the file</span><select value={enc} onChange={e => setEnc(e.target.value)}>{ENCODINGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label><span>Fix</span><select value={mode} onChange={e => setMode(e.target.value as 'shift' | 'sync')}><option value="shift">Shift everything by the same time</option><option value="sync">Two-point sync (shift and stretch)</option></select></label>
          </div>
          {mode === 'shift' ? (
            <div className="fields sm" style={{ marginTop: 8 }}>
              <label><span>Shift in seconds (+ later, − earlier)</span><input value={shift} inputMode="decimal" onChange={e => setShift(e.target.value)} /></label>
              <div className="row" style={{ alignItems: 'flex-end' }}>{[-1, -0.5, 0.5, 1].map(d => <button key={d} type="button" className="chip" onClick={() => setShift(String(Math.round(((parseOffset(shift) ?? 0) / 1000 + d) * 1000) / 1000))}>{d > 0 ? '+' : '−'}{Math.abs(d)} s</button>)}</div>
            </div>
          ) : (
            <div className="fields sm" style={{ marginTop: 8 }}>
              <label><span>Early line number</span><input value={i1} inputMode="numeric" onChange={e => setI1(e.target.value)} /></label>
              <label><span>It should start at (h:mm:ss.s)</span><input value={t1} onChange={e => setT1(e.target.value)} placeholder="0:00:12.5" /></label>
              <label><span>Late line number (blank = the last)</span><input value={i2} inputMode="numeric" onChange={e => setI2(e.target.value)} placeholder={String(n)} /></label>
              <label><span>It should start at</span><input value={t2} onChange={e => setT2(e.target.value)} placeholder="1:35:20" /></label>
            </div>
          )}
          {plan.msg && <p className="hint err" role="alert">{plan.msg}</p>}
          {!plan.msg && mode === 'sync' && <p className="hint">Shift {(plan.b / 1000).toFixed(3)} s and speed factor {plan.a.toFixed(6)}.</p>}
          {out && (out.dropped > 0 || out.clamped > 0) && <p className="hint err" role="status">Times cannot be negative: {out.dropped} subtitle{out.dropped === 1 ? ' that ended' : 's that ended'} before 0:00 {out.dropped === 1 ? 'is' : 'are'} removed{out.clamped ? ` and ${out.clamped} that started before 0:00 now start at 0:00` : ''}.</p>}
          <div className="fields sm" style={{ marginTop: 8 }}>
            <label><span>Save as</span><select value={fmtOut} onChange={e => setFmtOut(e.target.value as 'same' | 'srt' | 'vtt')}><option value="same">Same format ({doc.kind.toUpperCase()})</option><option value="srt">SRT</option><option value="vtt">WebVTT</option></select></label>
            <label className="tick"><input type="checkbox" checked={bom} onChange={e => setBom(e.target.checked)} /><span>Add a UTF-8 byte-order mark (for old TVs and players)</span></label>
          </div>
          {out && <div className="cols2"><div><b>Before</b><ol className="hint">{show(doc.cues)}</ol></div><div><b>After</b><ol className="hint">{show(out.cues)}</ol></div></div>}
          <div className="row"><button type="button" className="tap" disabled={!out?.cues.length || !!plan.msg} onClick={save}>Download {kind.toUpperCase()} (UTF-8)</button></div>
          <p className="hint">The file is saved as UTF-8, which keeps Hindi and other scripts correct in VLC, MX Player, Kodi and web players.</p>
        </>
      )}
    </div>
  );
}
