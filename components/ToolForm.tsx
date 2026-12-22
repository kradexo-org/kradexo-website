'use client';
import { useEffect, useState } from 'react';
import { FORMS } from '@/lib/tools/forms';

export function ToolForm({ slug }: { slug: string }) {
  const form = FORMS[slug];
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(form.fields.map(f => [f.id, f.def ?? ''])));
  const [round, setRound] = useState(0);
  const [ready, setReady] = useState(false); // random aur time wale result browser mein hi banein
  const [result, setResult] = useState<ReturnType<typeof form.run> | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Values like the current time can only be known in the browser, not when the page is built
    const live = form.fields.filter(f => f.now);
    if (live.length) setValues(old => ({ ...old, ...Object.fromEntries(live.map(f => [f.id, f.now!()])) }));
    setReady(true);
  }, [form]);
  useEffect(() => { if (ready) { setResult(form.run(values)); setCopied(false); } }, [ready, values, round, form]);

  const set = (id: string, v: string) => setValues(old => ({ ...old, [id]: v }));
  const copy = (text: string) => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {});

  return (
    <form className="tool-box" onSubmit={e => e.preventDefault()}>
      <div className="fields">
        {form.fields.map(f => f.type === 'checkbox' ? (
          <label key={f.id} className="tick"><input type="checkbox" id={`t-${f.id}`} checked={values[f.id] === 'yes'} onChange={e => set(f.id, e.target.checked ? 'yes' : '')} />{f.label}</label>
        ) : (
          <label key={f.id} className={f.type === 'textarea' ? 'wide' : undefined}>
            <span>{f.label}</span>
            {f.type === 'textarea' ? <textarea id={`t-${f.id}`} rows={6} value={values[f.id]} onChange={e => set(f.id, e.target.value)} />
              : f.type === 'select' ? <select id={`t-${f.id}`} value={values[f.id]} onChange={e => set(f.id, e.target.value)}>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              : <input id={`t-${f.id}`} type={f.type} value={values[f.id]} min={f.min} max={f.max} step={f.step} inputMode={f.type === 'number' ? 'decimal' : undefined} onChange={e => set(f.id, e.target.value)} />}
          </label>
        ))}
      </div>
      {form.again && <button type="button" className="chip" onClick={() => setRound(r => r + 1)}>{form.again}</button>}
      <div className="result" role="status" aria-live="polite">
        {typeof result === 'string' ? <p className="hint">{result}</p> : result && (
          <>
            {result.text !== undefined && (
              <div className="out"><pre>{result.text}</pre><button type="button" className="chip" onClick={() => copy(result.text!)}>{copied ? 'Copied' : 'Copy'}</button></div>
            )}
            {result.rows && <dl>{result.rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            {result.preview}
          </>
        )}
      </div>
    </form>
  );
}
