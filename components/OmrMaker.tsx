'use client';
import { useMemo, useState } from 'react';
import { omrCss, omrHtml, type OmrOpts } from '@/lib/omr';
import { printHtml } from '@/lib/printKit';

export function OmrMaker() {
  const [o, setO] = useState<OmrOpts>({ questions: 50, options: 4, cols: 3, title: 'Practice test', fields: true, rollDigits: 6, setCode: true, numbering: 'abc' });
  const set = <K extends keyof OmrOpts>(k: K, v: OmrOpts[K]) => setO(p => ({ ...p, [k]: v }));
  const n = (v: string, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.floor(Number(v)) || lo));
  const pages = useMemo(() => omrHtml(o), [o]);
  return (
    <div className="tool-box">
      <div className="fields sm">
        <label><span>Number of questions (1-200)</span><input type="number" inputMode="numeric" min={1} max={200} value={o.questions} onChange={e => set('questions', n(e.target.value, 1, 200))} /></label>
        <label><span>Options per question</span><select value={o.options} onChange={e => set('options', Number(e.target.value) as 4 | 5)}><option value={4}>4 options</option><option value={5}>5 options</option></select></label>
        <label><span>Option labels</span><select value={o.numbering} onChange={e => set('numbering', e.target.value as 'abc' | '1234')}><option value="abc">A B C D E</option><option value="1234">1 2 3 4 5</option></select></label>
        <label><span>Columns</span><select value={o.cols} onChange={e => set('cols', Number(e.target.value))}>{[1, 2, 3, 4, 5].map(c => <option key={c}>{c}</option>)}</select></label>
        <label><span>Sheet title</span><input value={o.title} maxLength={60} onChange={e => set('title', e.target.value)} /></label>
        <label><span>Roll number digits (0 for none)</span><input type="number" inputMode="numeric" min={0} max={10} value={o.rollDigits} onChange={e => set('rollDigits', n(e.target.value, 0, 10))} /></label>
        <label className="tick"><input type="checkbox" checked={o.fields} onChange={e => set('fields', e.target.checked)} /><span>Name, class and date lines</span></label>
        <label className="tick"><input type="checkbox" checked={o.setCode} onChange={e => set('setCode', e.target.checked)} /><span>Question paper set (A-D) circles</span></label>
      </div>
      <p className="hint" role="status">{o.questions} questions on {pages.length} A4 page{pages.length > 1 ? 's' : ''}. Questions go down each column in groups of 5, and a circle row is never split between pages.</p>
      <style>{omrCss('.omr-pv ', true)}</style>
      <div data-result className="omr-pv" style={{ overflowX: 'auto' }} dangerouslySetInnerHTML={{ __html: pages.slice(0, 2).join('') }} />
      {pages.length > 2 && <p className="hint">Showing the first 2 of {pages.length} pages.</p>}
      <div className="row"><button type="button" className="tap" onClick={() => printHtml('OMR sheet', pages.join(''), omrCss())}>Print or save as PDF</button></div>
      <p className="hint">Print at A4, 100% (Actual size), no headers or footers. This makes a practice sheet to fill by hand and check by eye or with a key. It does not scan or mark sheets, and it is not an official exam format.</p>
    </div>
  );
}
