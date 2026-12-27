'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DISCLAIMER, MAX_PEOPLE, SAMPLE, blank, children, descendants, importJson, treeSvg, type Person } from '@/lib/familytree';
import { download } from '@/lib/imageTools';
import { printHtml } from '@/lib/printKit';

const KEY = 'kradexo-family-tree';
export function FamilyTreeMaker() {
  const [people, setPeople] = useState<Person[]>(SAMPLE);
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [title, setTitle] = useState('Our family tree');
  const [sel, setSel] = useState<string>('b');
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const [confirmDel, setConfirmDel] = useState('');
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (v?.people) { setPeople(v.people); setTitle(v.title ?? ''); setLang(v.lang === 'hi' ? 'hi' : 'en'); setSel(v.people[0]?.id ?? ''); } } catch { /* start from the example */ } setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify({ people, title, lang })); } catch { /* storage full or off */ } }, [people, title, lang, ready]);

  const out = useMemo(() => treeSvg(people, lang, title), [people, lang, title]);
  const cur = people.find(p => p.id === sel);
  const upd = (patch: Partial<Person>) => setPeople(ps => ps.map(p => (p.id === sel ? { ...p, ...patch } : p)));
  const add = (parent: string) => {
    if (people.length >= MAX_PEOPLE) { setMsg(`A tree can hold ${MAX_PEOPLE} people.`); return; }
    const p = blank(parent); setPeople(ps => [...ps, p]); setSel(p.id); setMsg('');
  };
  const remove = (id: string) => {
    const gone = new Set([id, ...descendants(people, id)]);
    setPeople(ps => ps.filter(p => !gone.has(p.id))); setConfirmDel(''); setSel(''); setMsg(`Removed ${gone.size} ${gone.size === 1 ? 'person' : 'people'}.`);
  };
  const exportJson = () => download(new Blob([JSON.stringify({ app: 'kradexo-family-tree', version: 1, title, lang, people }, null, 1)], { type: 'application/json' }), 'family-tree.json');
  const importFile = async (f?: File) => {
    if (!f) return;
    const r = importJson(await f.text());
    if (typeof r === 'string') { setMsg(r); return; }
    try { const d = JSON.parse(await f.text()); if (typeof d.title === 'string') setTitle(d.title.slice(0, 80)); if (d.lang === 'hi' || d.lang === 'en') setLang(d.lang); } catch { /* title is optional */ }
    setPeople(r); setSel(r[0]?.id ?? ''); setMsg(`Opened ${r.length} people.`);
  };

  const row = (p: Person, depth: number): React.ReactNode => (
    <li key={p.id} style={{ marginLeft: depth ? 14 : 0 }}>
      <button type="button" className="chip" aria-pressed={sel === p.id} onClick={() => { setSel(p.id); setConfirmDel(''); }}>{p.name || '(no name)'}{p.spouse ? ` + ${p.spouse}` : ''}</button>
      {children(people, p.id).length > 0 && <ul style={{ listStyle: 'none', paddingLeft: 0 }}>{children(people, p.id).map(c => row(c, depth + 1))}</ul>}
    </li>
  );

  return (
    <div className="tool-box">
      <div className="fields sm">
        <label><span>Language of the labels</span><select value={lang} onChange={e => setLang(e.target.value as 'en' | 'hi')}><option value="en">English</option><option value="hi">हिन्दी</option></select></label>
        <label><span>Title</span><input value={title} maxLength={80} onChange={e => setTitle(e.target.value)} /></label>
      </div>
      <div className="ft-grid">
        <div>
          <b>People</b>
          <ul style={{ listStyle: 'none', paddingLeft: 0, margin: '6px 0' }}>{people.filter(p => !p.parent).map(p => row(p, 0))}</ul>
          <div className="row"><button type="button" className="chip" onClick={() => add('')}>Add a person at the top</button></div>
        </div>
        <div>
          {cur ? (
            <fieldset className="qp-sec" style={{ margin: 0 }}><legend>Edit {cur.name || 'person'}</legend>
              <div className="fields sm">
                <label><span>Name</span><input value={cur.name} maxLength={80} onChange={e => upd({ name: e.target.value })} lang={lang === 'hi' ? 'hi' : undefined} /></label>
                <label><span>Born (year or date)</span><input value={cur.born} maxLength={20} onChange={e => upd({ born: e.target.value })} /></label>
                <label><span>Died (leave empty if living)</span><input value={cur.died} maxLength={20} onChange={e => upd({ died: e.target.value })} /></label>
                <label><span>Husband or wife</span><input value={cur.spouse} maxLength={80} onChange={e => upd({ spouse: e.target.value })} lang={lang === 'hi' ? 'hi' : undefined} /></label>
                {cur.spouse && <><label><span>Spouse born</span><input value={cur.spouseBorn} maxLength={20} onChange={e => upd({ spouseBorn: e.target.value })} /></label>
                  <label><span>Spouse died</span><input value={cur.spouseDied} maxLength={20} onChange={e => upd({ spouseDied: e.target.value })} /></label></>}
              </div>
              <div className="row">
                <button type="button" className="chip" onClick={() => add(cur.id)}>Add a child</button>
                {confirmDel === cur.id
                  ? <button type="button" className="chip" onClick={() => remove(cur.id)}>Yes, remove {descendants(people, cur.id).length + 1} {descendants(people, cur.id).length ? 'people (with all children)' : 'person'}</button>
                  : <button type="button" className="chip" onClick={() => setConfirmDel(cur.id)}>Remove</button>}
              </div>
              <p className="hint">One husband or wife can be shown for each person. Children go under the couple.</p>
            </fieldset>
          ) : <p className="hint">Choose a person on the left to edit, or add one.</p>}
        </div>
      </div>
      {msg && <p className="hint" role="status">{msg}</p>}
      <p className="hint">{out.width > 0 && people.length} {people.length === 1 ? 'person' : 'people'}, {people.filter(p => p.spouse.trim()).length} spouses shown.</p>
      <div data-result className="ft-pv" style={{ overflowX: 'auto', border: '1px solid var(--line)', borderRadius: 12, background: '#fff' }} role="group" aria-label="Family tree preview" dangerouslySetInnerHTML={{ __html: out.svg }} />
      <div className="row">
        <button type="button" className="tap" onClick={() => printHtml(title || 'Family tree', `<div class="w">${out.svg}</div>`, `.w{padding:10mm}.w svg{width:100%;height:auto}`, out.width > out.height ? 'A4 landscape' : 'A4 portrait')}>Print or save as PDF</button>
        <button type="button" className="btn2" onClick={() => download(new Blob([out.svg], { type: 'image/svg+xml' }), 'family-tree.svg')}>Download SVG</button>
        <button type="button" className="btn2" onClick={exportJson}>Save file (to edit later)</button>
        <label className="chip">Open a saved file<input ref={file} type="file" accept=".json,application/json" hidden onChange={e => { importFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
        <button type="button" className="chip" onClick={() => { setPeople([]); setSel(''); setMsg('The tree is empty. Add the first person.'); }}>Start empty</button>
      </div>
      <p className="hint">{DISCLAIMER.en} Your tree is kept in this browser; use Save file to keep a copy or move it to another device.</p>
    </div>
  );
}
