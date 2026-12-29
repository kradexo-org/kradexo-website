'use client';
import { useEffect, useMemo, useState } from 'react';
import type * as P from '@/lib/panchang';
import type * as F from '@/lib/festivals';

// Mahine ka Hindu calendar: har din ki tithi, tyohar aur vrat. Din par click karo to us din ka poora panchang,
// Rahu Kaal aur Choghadiya usi jagah khulte hain. Gaanv ya shehar chunne par samay badal jaate hain.
const KEY = 'kx-city';
const MONTH_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
const FIRST = { y: 2026, m: 1 };
const LAST = { y: 2027, m: 12 };
type Tab = 'day' | 'rahu' | 'chog';

const todayIst = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const pad = (n: number) => String(n).padStart(2, '0');
const key = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

export function HinduCalendar() {
  const [lib, setLib] = useState<typeof P | null>(null);
  const [fest, setFest] = useState<typeof F.FESTIVALS>({});
  const [city, setCity] = useState('delhi');
  const [ym, setYm] = useState({ y: 2026, m: 12 });
  const [sel, setSel] = useState('');
  const [tab, setTab] = useState<Tab>('day');
  const [now, setNow] = useState(0);
  const [today, setToday] = useState('');

  useEffect(() => {
    const t = todayIst();
    setToday(t);
    setNow(Date.now());
    const [ty, tm] = t.split('-').map(Number);
    const inRange = (ty * 12 + tm) >= (FIRST.y * 12 + FIRST.m) && (ty * 12 + tm) <= (LAST.y * 12 + LAST.m);
    if (inRange) { setYm({ y: ty, m: tm }); setSel(t); } else { setYm({ y: FIRST.y, m: FIRST.m }); setSel(key(FIRST.y, FIRST.m, 1)); }
    try { const c = localStorage.getItem(KEY); if (c) setCity(c); } catch {}
    import('@/lib/panchang').then(setLib);
    import('@/lib/festivals').then(x => setFest(x.FESTIVALS));
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const pick = (c: string) => { setCity(c); try { localStorage.setItem(KEY, c); } catch {} };

  const city0 = lib ? (lib.CITIES.find(x => x.slug === city) ?? lib.CITIES[0]) : null;
  const nDays = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate();
  const lead = new Date(Date.UTC(ym.y, ym.m - 1, 1)).getUTCDay();
  const list = useMemo(() => {
    if (!lib || !city0) return null;
    return Array.from({ length: nDays }, (_, i) => lib.dayLite(city0, ym.y, ym.m, i + 1));
  }, [lib, city0, nDays, ym]);

  const step = (n: number) => {
    const idx = ym.y * 12 + (ym.m - 1) + n;
    const y = Math.floor(idx / 12), m = (idx % 12) + 1;
    if (y * 12 + m < FIRST.y * 12 + FIRST.m || y * 12 + m > LAST.y * 12 + LAST.m) return;
    setYm({ y, m });
    setSel(key(y, m, 1));
  };
  const go = (y: number, m: number) => { setYm({ y, m }); setSel(key(y, m, 1)); };
  const atFirst = ym.y === FIRST.y && ym.m === FIRST.m;
  const atLast = ym.y === LAST.y && ym.m === LAST.m;

  const selDay = sel ? Number(sel.slice(8)) : 0;
  const inMonth = sel.startsWith(`${ym.y}-${pad(ym.m)}`);
  const full = useMemo(() => (lib && city0 && inMonth && selDay ? lib.panchang(city0, ym.y, ym.m, selDay) : null), [lib, city0, inMonth, selDay, ym]);
  const cur = full && list ? { r: full, month: list[selDay - 1].month } : null;
  const live = (s: { start: number; end: number }) => sel === today && now >= s.start && now < s.end;
  const tm = (ms: number | null) => lib!.fmtTime(ms, ym.y, ym.m, selDay);
  const span = (s: P.Span) => `${tm(s.start)} – ${tm(s.end)}`;

  // Is mahine ke purnimanta Hindu mahine, jaise "मार्गशीर्ष · पौष"
  const hinduNames = useMemo(() => {
    if (!list || !lib) return '';
    const seen: string[] = [];
    for (const d of list) {
      const nm = lib.MONTHS_HI[d.month.purnimanta] + (d.month.adhika ? ' (अधिक)' : '');
      if (!seen.includes(nm)) seen.push(nm);
    }
    return seen.join(' · ');
  }, [list, lib]);

  const monthList = useMemo(() => {
    if (!list) return [];
    return list.flatMap((_, i) => (fest[key(ym.y, ym.m, i + 1)] ?? []).map(f => ({ d: i + 1, name: f[1], en: f[0], kind: f[2] })));
  }, [list, fest, ym]);

  return (
    <form className="tool-box pn hc" onSubmit={e => e.preventDefault()}>
      <div className="hc-left">
        <div className="hc-controls">
          <label>
            <span>शहर (City)</span>
            <select id="t-city" value={city} onChange={e => pick(e.target.value)}>
              {(lib?.CITIES ?? [{ slug: city, name: city.charAt(0).toUpperCase() + city.slice(1), hi: '' }]).map(c => <option key={c.slug} value={c.slug}>{c.hi ? `${c.hi} · ` : ''}{c.name}</option>)}
            </select>
          </label>
          <label>
            <span>महीना (Month)</span>
            <select id="t-month" value={ym.m} onChange={e => go(ym.y, Number(e.target.value))}>
              {MONTH_HI.map((h, i) => <option key={i} value={i + 1}>{h} · {MONTH_EN[i]}</option>)}
            </select>
          </label>
          <label>
            <span>साल (Year)</span>
            <select id="t-year" value={ym.y} onChange={e => go(Number(e.target.value), ym.m)}>
              {[2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        </div>

        <div className="hc-nav">
          <button type="button" className="chip" aria-label="Previous month" disabled={atFirst} onClick={() => step(-1)}>‹ पिछला</button>
          <div className="hc-title">
            <h2>{MONTH_HI[ym.m - 1]} {ym.y}</h2>
            <small>{MONTH_EN[ym.m - 1]} · {hinduNames}</small>
          </div>
          <button type="button" className="chip" aria-label="Next month" disabled={atLast} onClick={() => step(1)}>अगला ›</button>
        </div>

      <div className="hc-grid" role="group" aria-label={`${MONTH_EN[ym.m - 1]} ${ym.y}`}>
        {DOW.map(d => <span key={d} className="hc-dow">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} className="hc-blank" />)}
        {Array.from({ length: nDays }, (_, i) => {
          const d = list?.[i];
          const k = key(ym.y, ym.m, i + 1);
          const f = fest[k] ?? [];
          const hasFest = f.some(x => x[2] === 'f');
          const hasVrat = f.some(x => x[2] === 'v');
          return (
            <button key={k} type="button" aria-pressed={sel === k}
              className={`hc-day${sel === k ? ' sel' : ''}${today === k ? ' today' : ''}${d && (d.tithi.num === 15 || d.tithi.num === 30) ? ' moon' : ''}`}
              onClick={() => { setSel(k); if (window.innerWidth <= 760) setTimeout(() => document.querySelector('.hc .result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }}>
              <b>{i + 1}</b>
              <small>{d ? d.tithi.hi : '\u00a0'}</small>
              <i>{hasFest && <u className="f" />}{hasVrat && <u className="v" />}</i>
              {f.length > 0 && <em>{f.map(x => x[1]).slice(0, 2).join(' · ')}</em>}
            </button>
          );
        })}
      </div>
      <p className="hint hc-key"><u className="f" /> त्योहार (festival) &nbsp; <u className="v" /> व्रत (vrat) &nbsp; · तिथि सूर्योदय के समय की है। Tithi shown is the one at sunrise.</p>
      </div>

      <div className="result" role="status" aria-live="polite">
        {!lib || !cur || !city0 ? <p className="hint">Loading calendar…</p> : (() => {
          const r = cur.r;
          const f = fest[sel] ?? [];
          const mname = lib.MONTHS_HI[cur.month.purnimanta] + (cur.month.adhika ? ' (अधिक)' : '');
          return <>
            <p className="pn-head"><b>{selDay} {MONTH_HI[ym.m - 1]} {ym.y}</b> · {lib.WEEKDAYS_HI[r.weekday]} · {city0.hi}</p>
            <div className="hc-summary">
              <div><span>हिंदू महीना</span><b>{mname}</b></div>
              <div><span>तिथि</span><b>{r.tithi.pakshaHi} {r.tithi.hi}</b></div>
              <div><span>नक्षत्र</span><b>{r.nakshatra.hi}</b></div>
            </div>
            {f.length > 0
              ? <ul className="hc-fest">{f.map((x, i) => <li key={i} className={x[2]}>{x[1]} <small>{x[0]}</small></li>)}</ul>
              : <p className="hint">इस दिन कोई बड़ा त्योहार या व्रत सूची में नहीं है। No major festival or vrat listed for this day.</p>}

            <div className="hc-tabs" role="tablist">
              {([['day', 'पंचांग'], ['rahu', 'राहु काल'], ['chog', 'चौघड़िया']] as [Tab, string][]).map(([t, label]) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{label}</button>
              ))}
            </div>

            {tab === 'day' && <dl>
              <div><dt>तिथि (Tithi)</dt><dd>{r.tithi.pakshaHi} {r.tithi.hi} · {r.tithi.paksha} {r.tithi.name}<small className="pn-sub">{tm(r.tithi.start)} से {tm(r.tithi.end)} तक</small></dd></div>
              <div><dt>नक्षत्र (Nakshatra)</dt><dd>{r.nakshatra.hi} · {r.nakshatra.name}<small className="pn-sub">{tm(r.nakshatra.end)} तक</small></dd></div>
              <div><dt>सूर्योदय · सूर्यास्त</dt><dd>{tm(r.sunrise)} · {tm(r.sunset)}</dd></div>
              <div><dt>चंद्रोदय (Moonrise)</dt><dd>{tm(r.moonrise)}</dd></div>
              <div><dt>अभिजित मुहूर्त (Abhijit)</dt><dd>{span(r.abhijit)}</dd></div>
              <div><dt>ब्रह्म मुहूर्त (Brahma)</dt><dd>{span(r.brahma)}</dd></div>
            </dl>}

            {tab === 'rahu' && <dl>
              <div className={live(r.rahu) ? 'pn-now' : undefined}><dt>राहु काल (Rahu Kaal)</dt><dd>{span(r.rahu)}</dd></div>
              <div><dt>गुलिक काल (Gulika)</dt><dd>{span(r.gulika)}</dd></div>
              <div><dt>यमगण्ड (Yamaganda)</dt><dd>{span(r.yama)}</dd></div>
            </dl>}

            {tab === 'chog' && [['दिन (Day)', r.choghadiya.day], ['रात (Night)', r.choghadiya.night]].map(([title, rows]) => (
              <div className="pn-wrap" key={title as string}>
                <h2>{title as string}</h2>
                <table className="pn-t">
                  <thead><tr><th>चौघड़िया</th><th>समय (Time)</th></tr></thead>
                  <tbody>{(rows as P.Choghadiya[]).map((c, i) => (
                    <tr key={i} className={`pn-${c.kind}${live(c) ? ' now' : ''}`}><td>{c.hi} · {c.name}{live(c) ? ' ← अभी' : ''}</td><td>{span(c)}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            ))}
          </>;
        })()}
        {list && monthList.length > 0 && (
          <div className="pn-wrap hc-list">
            <h2>इस महीने के त्योहार और व्रत (This month)</h2>
            <table className="pn-t">
              <tbody>{monthList.map((x, i) => (
                <tr key={i} className={x.kind === 'f' ? 'hc-f' : 'hc-v'}><td>{x.d} {MONTH_HI[ym.m - 1]}</td><td>{x.name} <small className="pn-sub">{x.en}</small></td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {list && <p className="hint pn-note">तारीखें दिल्ली के पंचांग के हिसाब से हैं और राज्य या परंपरा के अनुसार एक दिन आगे-पीछे हो सकती हैं। व्रत से पहले अपने पंडित या परिवार की परंपरा से पक्का करें। Dates follow the common North India panchang and may move by a day in some regions. Confirm with your pandit before a vrat.</p>}
        {list && <p className="hint pn-note hc-gov">सरकारी छुट्टी की तारीख पंचांग की तारीख से अलग हो सकती है। जैसे 2027 में केंद्र सरकार की सूची में होली की छुट्टी 23 मार्च है, जबकि यहाँ पंचांग के अनुसार होली 22 मार्च दिखती है। The government holiday can differ from the panchang date: for 2027 the central government list (DoPT) gives Holi as 23 March, while the panchang date shown here is 22 March. <a href="https://dopt.gov.in/static/uploads/2026/08/2ffd159748162a48c025f7e6ca5807d5.pdf" target="_blank" rel="noopener">DoPT holiday list for 2027 (PDF)</a></p>}
      </div>
    </form>
  );
}
