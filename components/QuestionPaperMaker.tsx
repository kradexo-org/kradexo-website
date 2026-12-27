'use client';
import { useEffect, useMemo, useState } from 'react';
import { DEFAULT, LABELS, TYPES, paperCss, paperHtml, totals, type Header, type Paper, type QType, type Section } from '@/lib/paper';
import { printHtml } from '@/lib/printKit';

const CUR = 'kradexo-qp-current', DRAFTS = 'kradexo-qp-drafts';
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };

export function QuestionPaperMaker() {
  const [p, setP] = useState<Paper>(DEFAULT);
  const [drafts, setDrafts] = useState<Record<string, Paper>>({});
  const [name, setName] = useState('');
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => { setP(load(CUR, DEFAULT)); setDrafts(load(DRAFTS, {})); setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(CUR, JSON.stringify(p)); } catch { /* storage may be full or off */ } }, [p, ready]);

  const t = useMemo(() => totals(p), [p]);
  const html = useMemo(() => paperHtml(p), [p]);
  const L = LABELS[p.lang];
  const maxNum = Number(p.head.max);
  const mismatch = p.head.max.trim() !== '' && Number.isFinite(maxNum) && maxNum !== t.total;

  const head = (k: keyof Header, v: string) => setP(x => ({ ...x, head: { ...x.head, [k]: v } }));
  const sec = (i: number, v: Partial<Section>) => setP(x => ({ ...x, sections: x.sections.map((s, j) => (j === i ? { ...s, ...v } : s)) }));
  const save = () => {
    const n = name.trim() || `${p.head.subject || 'Paper'} ${p.head.exam}`.trim();
    const next = { ...drafts, [n]: p }; setDrafts(next); setName(n);
    try { localStorage.setItem(DRAFTS, JSON.stringify(next)); setNote(`Saved "${n}" in this browser.`); } catch { setNote('Could not save: the browser storage is full or switched off.'); }
  };
  const del = (n: string) => { const next = { ...drafts }; delete next[n]; setDrafts(next); try { localStorage.setItem(DRAFTS, JSON.stringify(next)); } catch { /* ignore */ } };
  const num = (v: string, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.floor(Number(v)) || 0));

  const fields: [keyof Header, string][] = [['school', 'School or institute'], ['exam', 'Exam name'], ['cls', L.cls], ['subject', L.subject], ['time', L.time], ['max', `${L.max} (leave empty to use the total)`], ['date', L.date]];
  return (
    <div className="tool-box">
      <div className="fields sm">
        <label><span>Paper language labels</span><select value={p.lang} onChange={e => setP({ ...p, lang: e.target.value as 'en' | 'hi' })}><option value="en">English</option><option value="hi">हिन्दी (Hindi)</option></select></label>
        {fields.map(([k, label]) => <label key={k}><span>{label}</span><input value={p.head[k]} maxLength={80} onChange={e => head(k, e.target.value)} lang={p.lang === 'hi' ? 'hi' : undefined} /></label>)}
      </div>
      <label className="fields wide" style={{ marginTop: 8 }}><span>General instructions (one per line)</span><textarea rows={3} value={p.head.note} onChange={e => head('note', e.target.value)} /></label>

      {p.sections.map((s, i) => (
        <fieldset key={i} className="qp-sec">
          <legend>Section {String.fromCharCode(65 + i)}: {t.per[i].n} question{t.per[i].n === 1 ? '' : 's'}, {t.per[i].marks} marks</legend>
          <div className="fields sm">
            <label><span>Heading</span><input value={s.title} maxLength={50} onChange={e => sec(i, { title: e.target.value })} /></label>
            <label><span>Question type</span><select value={s.type} onChange={e => sec(i, { type: e.target.value as QType })}>{TYPES.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
            <label><span>Marks for each</span><input type="number" min={0} max={100} step={1} value={s.marks} onChange={e => sec(i, { marks: num(e.target.value, 0, 100) })} /></label>
            <label><span>Attempt any (0 = all)</span><input type="number" min={0} max={100} value={s.attempt} onChange={e => sec(i, { attempt: num(e.target.value, 0, 100) })} /></label>
            <label><span>Writing lines under each</span><input type="number" min={0} max={12} value={s.lines} onChange={e => sec(i, { lines: num(e.target.value, 0, 12) })} /></label>
          </div>
          {t.per[i].bad && <p className="hint err" role="alert">You ask to attempt {s.attempt} but this section has only {t.per[i].n} questions. The marks count {t.per[i].count}.</p>}
          <label className="fields wide"><span>{s.type === 'mcq' ? 'Questions, one per line: question | option | option | option | option | =b (the answer, optional)' : 'Questions, one per line (add => answer for the answer key)'}</span>
            <textarea rows={5} value={s.text} onChange={e => sec(i, { text: e.target.value })} lang={p.lang === 'hi' ? 'hi' : undefined} /></label>
          <button type="button" className="chip" onClick={() => setP(x => ({ ...x, sections: x.sections.filter((_, j) => j !== i) }))} disabled={p.sections.length < 2}>Remove this section</button>
        </fieldset>
      ))}
      <div className="row">
        <button type="button" className="chip" disabled={p.sections.length >= 8} onClick={() => setP(x => ({ ...x, sections: [...x.sections, { title: '', type: 'short', marks: 1, attempt: 0, lines: 0, text: '' }] }))}>Add a section</button>
        <label className="chip"><input type="checkbox" checked={p.key} onChange={e => setP({ ...p, key: e.target.checked })} /> Answer key page</label>
      </div>

      <p className="hint" role="status"><b>Total marks: {t.total}</b>{p.head.max.trim() ? ` · ${L.max} you typed: ${p.head.max}` : ''}</p>
      {mismatch && <p className="hint err" role="alert">The marks of the questions add up to {t.total}, but {L.max} says {p.head.max}. Change one of them.</p>}

      <div data-result className="qp-pv" style={{ overflowX: 'auto' }}><style>{paperCss('.qp-pv ') + '.qp-pv .qp{zoom:.55;margin:0 auto 10px;border:1px solid #ccc}'}</style><div dangerouslySetInnerHTML={{ __html: html }} /></div>
      <div className="row"><button type="button" className="tap" onClick={() => printHtml('Question paper', html, paperCss())}>Print or save as PDF</button></div>
      <p className="hint">Choose A4 and 100% scale in the print dialog, and Save as PDF if you want a file. Questions are never split across pages.</p>

      <details style={{ marginTop: 12 }}><summary>Saved drafts ({Object.keys(drafts).length})</summary>
        <div className="row"><input value={name} onChange={e => setName(e.target.value)} placeholder="Draft name" aria-label="Draft name" maxLength={60} /><button type="button" className="chip" onClick={save}>Save this paper</button></div>
        {note && <p className="hint" role="status">{note}</p>}
        <ul>{Object.keys(drafts).map(n => <li key={n}>{n} <button type="button" className="chip" onClick={() => { setP(drafts[n]); setName(n); }}>Open</button> <button type="button" className="chip" onClick={() => del(n)}>Delete</button></li>)}</ul>
        <p className="hint">Drafts stay in this browser only. Clearing site data removes them.</p>
      </details>
    </div>
  );
}
