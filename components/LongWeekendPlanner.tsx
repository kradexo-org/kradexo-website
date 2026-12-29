'use client';
import { useEffect, useMemo, useState } from 'react';
import { CENTRAL, DOW, MONTH, SOURCE_NAME, SOURCE_URL, STYLES, WEEKLY, YEAR, buildPlan, dn, groupDays, inYear, isWeeklyOff, label, toIcs, weekday } from '@/lib/longweekend';
import type { Break, IcsEvent, Style, WeeklyOff } from '@/lib/longweekend';
import { download } from '@/lib/imageTools';

// Long weekend aur leave planner 2027. Holiday list Central Government ke official OM se hai; state ya office ki apni
// chhuttiyaan user khud jodta hai. Sab kuch browser mein; sirf user ki list (hataayi gayi/jodi gayi) is device par yaad rehti hai.
const STORE = 'kx-lw-2027';
type Custom = { id: string; date: string; name: string };
type Office = 'delhi' | 'outside';
type View = 'plan' | 'calendar' | 'holidays';

const OFFICES: [Office, string][] = [
  ['delhi', 'Central Govt office in Delhi / New Delhi (17 holidays)'],
  ['outside', 'Central Govt office outside Delhi (14 + 3 you choose)'],
];
const preset = (o: Office) => (o === 'delhi' ? [] : CENTRAL.filter(h => h.optional).map(h => h.id));

export function LongWeekendPlanner() {
  const [weekly, setWeekly] = useState<WeeklyOff>('sat-sun');
  const [leaves, setLeaves] = useState('4');
  const [style, setStyle] = useState<Style>('value');
  const [office, setOffice] = useState<Office>('delhi');
  const [removed, setRemoved] = useState<string[]>([]);
  const [custom, setCustom] = useState<Custom[]>([]);
  const [view, setView] = useState<View>('plan');
  const [newDate, setNewDate] = useState('');
  const [newName, setNewName] = useState('');
  const [msg, setMsg] = useState('');
  const [today, setToday] = useState(0);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (s) { setOffice(s.office === 'outside' ? 'outside' : 'delhi'); setRemoved(Array.isArray(s.removed) ? s.removed : []); setCustom(Array.isArray(s.custom) ? s.custom : []); }
    } catch {}
    setToday(dn(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())));
  }, []);
  const keep = (o: Office, r: string[], c: Custom[]) => { try { localStorage.setItem(STORE, JSON.stringify({ office: o, removed: r, custom: c })); } catch {} };

  const holidays = useMemo(() => [
    ...CENTRAL.filter(h => !removed.includes(h.id)).map(h => ({ date: h.date, name: h.name })),
    ...custom.map(c => ({ date: c.date, name: c.name })),
  ], [removed, custom]);
  const L = Math.max(0, Math.min(40, Math.floor(Number(leaves) || 0)));
  const plan = useMemo(() => buildPlan(weekly, holidays, L, style), [weekly, holidays, L, style]);
  const used = plan.leaveDays.length;

  const changeOffice = (o: Office) => { setOffice(o); const r = preset(o); setRemoved(r); keep(o, r, custom); };
  const toggle = (id: string) => { const r = removed.includes(id) ? removed.filter(x => x !== id) : [...removed, id]; setRemoved(r); keep(office, r, custom); };
  const add = () => {
    const name = newName.trim();
    if (!newDate || !inYear(dn(newDate))) { setMsg(`Pick a date in ${YEAR}.`); return; }
    if (!name) { setMsg('Give the holiday a name.'); return; }
    const c = [...custom, { id: `${newDate}-${Date.now()}`, date: newDate, name }].sort((a, b) => a.date.localeCompare(b.date));
    setCustom(c); keep(office, removed, c); setNewDate(''); setNewName(''); setMsg(`Added ${name}.`);
  };
  const drop = (id: string) => { const c = custom.filter(x => x.id !== id); setCustom(c); keep(office, removed, c); };

  const exportIcs = () => {
    const ev: IcsEvent[] = [...holidays].sort((a, b) => a.date.localeCompare(b.date)).map(h => ({ start: dn(h.date), end: dn(h.date), summary: h.name, description: 'Holiday ' + YEAR }));
    for (const [a, b] of groupDays(plan.leaveDays)) ev.push({ start: a, end: b, summary: 'Apply for leave', description: `Planned leave ${label(a)}${b > a ? ' to ' + label(b) : ''} for a longer break.` });
    download(new Blob([toIcs(ev)], { type: 'text/calendar;charset=utf-8' }), `holidays-and-leave-${YEAR}.ics`);
  };

  const rangeText = (b: Break) => b.start === b.end ? label(b.start) : `${label(b.start)} to ${label(b.end)}`;
  const row = (b: Break, k: number) => (
    <li key={k} className="lw-row">
      <div><b>{rangeText(b)}</b> <span className="lw-days">{b.length} days off</span></div>
      {b.leave.length > 0 && <div className="lw-take">Take leave: {b.leave.map(d => label(d)).join(', ')} <small>({b.leave.length} {b.leave.length === 1 ? 'leave' : 'leaves'} for {b.length} days)</small></div>}
      {b.holidays.length > 0 && <div className="lw-hol">{b.holidays.map(h => h.name).filter((x, i, a) => a.indexOf(x) === i).join(' · ')}</div>}
    </li>
  );

  const monthCells = (m: number) => {
    const first = dn(`${YEAR}-${String(m + 1).padStart(2, '0')}-01`);
    const days = new Date(Date.UTC(YEAR, m + 1, 0)).getUTCDate();
    const inBreak = new Set<number>();
    for (const b of [...plan.baseline, ...plan.planned]) for (let d = b.start; d <= b.end; d++) inBreak.add(d);
    return (
      <section key={m} className="lw-month" aria-label={`${MONTH[m]} ${YEAR}`}>
        <h3>{MONTH[m]}</h3>
        <div className="lw-grid">
          {DOW.map(d => <span key={d} className="lw-dow" aria-hidden="true">{d[0]}</span>)}
          {Array.from({ length: weekday(first) }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const d = first + i, k = plan.kinds[d - plan.from];
            const nm = plan.names.get(d);
            const text = k === 'holiday' ? nm!.join(', ') : k === 'leave' ? 'Take leave' : k === 'weekly' ? (nm ? nm.join(', ') + ' (on a weekly off)' : 'Weekly off') : 'Working day';
            const cls = `lw-d lw-${k}${nm && k === 'weekly' ? ' lw-hw' : ''}${inBreak.has(d) ? ' lw-in' : ''}${today === d ? ' lw-today' : ''}`;
            return <span key={d} className={cls} title={`${label(d, true)}: ${text}`}>{i + 1}<span className="sr-only"> {label(d)}: {text}</span></span>;
          })}
        </div>
      </section>
    );
  };

  const longWeekends = plan.baseline.length;
  const sunHol = CENTRAL.filter(h => !removed.includes(h.id) && isWeeklyOff(dn(h.date), weekly));

  return (
    <form className={`tool-box lw${view === 'plan' ? '' : ' lw-wide'}`} onSubmit={e => e.preventDefault()}>
      <div className="fields sm">
        <label><span>Weekly off</span>
          <select id="t-weekly" value={weekly} onChange={e => setWeekly(e.target.value as WeeklyOff)}>{WEEKLY.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label><span>Spare leaves you can take</span>
          <input id="t-leaves" type="number" min={0} max={40} value={leaves} onChange={e => setLeaves(e.target.value)} />
        </label>
        <label><span>Plan style</span>
          <select id="t-style" value={style} onChange={e => setStyle(e.target.value as Style)}>{STYLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label><span>Holiday list</span>
          <select aria-label="Holiday list" value={office} onChange={e => changeOffice(e.target.value as Office)}>{OFFICES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
      </div>

      <div className="lw-tabs" role="tablist" aria-label="View">
        {([['plan', 'Plan'], ['calendar', 'Calendar'], ['holidays', `Holidays (${holidays.length})`]] as [View, string][]).map(([v, t]) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{t}</button>
        ))}
        <button type="button" className="chip lw-ics" onClick={exportIcs}>Download .ics</button>
      </div>

      <div className="result" role="status" aria-live="polite">
        {view === 'plan' && <>
          <p className="lw-sum">
            <b>{longWeekends}</b> long weekend{longWeekends === 1 ? '' : 's'} of 3 or more days with no leave
            {L > 0 && <>, and with your <b>{L}</b> leave{L === 1 ? '' : 's'} the longest break becomes <b>{plan.longest}</b> days{used < L ? ` (${L - used} leave${L - used === 1 ? '' : 's'} would not make a break longer, so they are left over)` : ''}</>}.
          </p>
          <h2>Long weekends without taking leave</h2>
          {plan.baseline.length === 0 ? <p className="hint">None with this weekly off and holiday list. Add leaves below to make one.</p> : <ul className="lw-list">{plan.baseline.map(row)}</ul>}
          {L > 0 && <>
            <h2>Best use of {L} leave{L === 1 ? '' : 's'}</h2>
            {plan.planned.length === 0 ? <p className="hint">No better break found. Try another plan style or more leaves.</p> : <ul className="lw-list">{plan.planned.map(row)}</ul>}
          </>}
          {sunHol.length > 0 && <p className="hint">On a weekly off, so no extra day: {sunHol.map(h => `${h.name} (${label(dn(h.date))})`).join(', ')}. The Government does not give a substitute holiday (OM para 3.2).</p>}
        </>}

        {view === 'calendar' && <>
          <div className="lw-key hint" aria-hidden="true"><i className="lw-weekly" /> weekly off &nbsp; <i className="lw-holiday" /> holiday &nbsp; <i className="lw-leave" /> take leave &nbsp; <i className="lw-in" /> inside a long break</div>
          <div className="lw-months">{Array.from({ length: 12 }, (_, m) => monthCells(m))}</div>
        </>}

        {view === 'holidays' && <>
          <p className="hint">Untick a holiday your office does not give. Dates are from the official list; a tag shows the ones that can move by a day.</p>
          <ul className="lw-hlist">
            {CENTRAL.map(h => {
              const wk = isWeeklyOff(dn(h.date), weekly);
              return (
                <li key={h.id}>
                  <label>
                    <input type="checkbox" checked={!removed.includes(h.id)} onChange={() => toggle(h.id)} />
                    <span className="lw-hd">{label(dn(h.date))}</span>
                    <span>{h.name}</span>
                    {h.moon && <small className="lw-tag" title="The date can change by a day after the moon is sighted">moon-sighting</small>}
                    {h.optional && office === 'outside' && <small className="lw-tag">optional: choose 3</small>}
                    {wk && <small className="lw-tag">falls on weekly off</small>}
                  </label>
                </li>
              );
            })}
          </ul>
          <h2>Add your own holiday</h2>
          <div className="lw-add">
            <label><span>Date ({YEAR})</span><input type="date" min={`${YEAR}-01-01`} max={`${YEAR}-12-31`} value={newDate} onChange={e => setNewDate(e.target.value)} /></label>
            <label><span>Name</span><input value={newName} onChange={e => setNewName(e.target.value)} maxLength={60} placeholder="State holiday, bank holiday, office day off" /></label>
            <button type="button" className="chip" onClick={add}>Add holiday</button>
          </div>
          {msg && <p className="hint" role="status">{msg}</p>}
          {custom.length > 0 && <ul className="lw-hlist">{custom.map(c => <li key={c.id}><span className="lw-hd">{label(dn(c.date))}</span><span>{c.name}</span> <button type="button" className="chip" onClick={() => drop(c.id)} aria-label={`Remove ${c.name}`}>Remove</button></li>)}</ul>}
        </>}

        <p className="hint lw-src">Holiday dates: <a href={SOURCE_URL} target="_blank" rel="noopener">{SOURCE_NAME}</a>. State governments, banks and schools publish their own lists, and your office list may differ: check it and add or remove days above.</p>
      </div>
    </form>
  );
}
