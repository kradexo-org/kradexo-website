'use client';
import { useEffect, useMemo, useState } from 'react';
import type * as P from '@/lib/panchang';

// Teeno panchang tools ek hi hisaab se chalte hain; variant batata hai kya dikhana hai.
type Variant = 'today' | 'rahu' | 'chog';
const KEY = 'kx-city';

const todayIst = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const ymd = (s: string): [number, number, number] | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};
const addDays = (s: string, n: number) => { const [y, m, d] = ymd(s)!; return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };

export function PanchangTool({ variant }: { variant: Variant }) {
  const [lib, setLib] = useState<typeof P | null>(null);
  const [city, setCity] = useState('delhi');
  const [date, setDate] = useState('');
  const [now, setNow] = useState(0);

  useEffect(() => {
    setDate(todayIst());
    setNow(Date.now());
    try { const c = localStorage.getItem(KEY); if (c) setCity(c); } catch {}
    import('@/lib/panchang').then(setLib);
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const pick = (c: string) => { setCity(c); try { localStorage.setItem(KEY, c); } catch {} };
  const parts = ymd(date);

  const data = useMemo(() => {
    if (!lib || !parts) return null;
    const c = lib.CITIES.find(x => x.slug === city) ?? lib.CITIES[0];
    try {
      const [y, m, d] = parts;
      const week = variant === 'rahu' ? Array.from({ length: 7 }, (_, i) => { const [wy, wm, wd] = ymd(addDays(date, i))!; return lib.panchang(c, wy, wm, wd); }) : [];
      return { day: lib.panchang(c, y, m, d), week, c };
    } catch { return null; }
  }, [lib, city, date, variant]); // eslint-disable-line react-hooks/exhaustive-deps

  const t = (ms: number | null, y = parts![0], m = parts![1], d = parts![2]) => lib!.fmtTime(ms, y, m, d);
  const span = (s: P.Span) => `${t(s.start)} – ${t(s.end)}`;
  const isToday = date === todayIst();
  const live = (s: { start: number; end: number }) => isToday && now >= s.start && now < s.end;

  return (
    <form className="tool-box pn" onSubmit={e => e.preventDefault()}>
      <div className="fields">
        <label>
          <span>शहर (City)</span>
          <select id="t-city" value={city} onChange={e => pick(e.target.value)}>
            {(lib?.CITIES ?? [{ slug: city, name: city.charAt(0).toUpperCase() + city.slice(1), hi: '' }]).map(c => <option key={c.slug} value={c.slug}>{c.hi ? `${c.hi} · ` : ''}{c.name}</option>)}
          </select>
        </label>
        <label>
          <span>तारीख (Date)</span>
          <input id="t-date" type="date" value={date} onChange={e => e.target.value && setDate(e.target.value)} />
        </label>
      </div>
      <button type="button" className="chip" onClick={() => setDate(todayIst())}>आज (Today)</button>

      <div className="result" role="status" aria-live="polite">
        {!data ? <p className="hint">Loading panchang…</p> : (() => {
          const r = data.day;
          const wd = `${lib!.WEEKDAYS_HI[r.weekday]} · ${lib!.WEEKDAYS[r.weekday]}`;
          const head = <p className="pn-head"><b>{data.c.hi}</b> · {wd} · {parts![2]}/{parts![1]}/{parts![0]}</p>;

          if (variant === 'chog') {
            const table = (title: string, rows: P.Choghadiya[]) => (
              <div className="pn-wrap">
                <h2>{title}</h2>
                <table className="pn-t">
                  <thead><tr><th>चौघड़िया</th><th>समय (Time)</th></tr></thead>
                  <tbody>{rows.map((c, i) => (
                    <tr key={i} className={`pn-${c.kind}${live(c) ? ' now' : ''}`}>
                      <td>{c.hi} · {c.name}{live(c) ? ' ← अभी' : ''}</td><td>{span(c)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            );
            return <>{head}{table('दिन (Day)', r.choghadiya.day)}{table('रात (Night)', r.choghadiya.night)}
              <p className="hint">हरा = शुभ (Amrit, Shubh, Labh), पीला = सामान्य (Chal), लाल = अशुभ (Udveg, Rog, Kaal)। Green is good, amber is neutral, red is best avoided.</p></>;
          }

          if (variant === 'rahu') {
            return <>
              {head}
              <dl>
                <div className={live(r.rahu) ? 'pn-now' : undefined}><dt>राहु काल (Rahu Kaal)</dt><dd>{span(r.rahu)}</dd></div>
                <div><dt>गुलिक काल (Gulika Kaal)</dt><dd>{span(r.gulika)}</dd></div>
                <div><dt>यमगण्ड (Yamaganda)</dt><dd>{span(r.yama)}</dd></div>
                <div><dt>सूर्योदय · सूर्यास्त (Sunrise · Sunset)</dt><dd>{t(r.sunrise)} · {t(r.sunset)}</dd></div>
              </dl>
              <div className="pn-wrap">
                <h2>अगले 7 दिन (Next 7 days)</h2>
                <table className="pn-t">
                  <thead><tr><th>दिन (Day)</th><th>राहु काल (Rahu Kaal)</th></tr></thead>
                  <tbody>{data.week.map((w, i) => (
                    <tr key={i}><td>{w.d}/{w.m} · {lib!.WEEKDAYS_HI[w.weekday]}</td><td>{t(w.rahu.start, w.y, w.m, w.d)} – {t(w.rahu.end, w.y, w.m, w.d)}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            </>;
          }

          const tithiEnd = r.tithi.end;
          return <>
            {head}
            <dl>
              <div><dt>तिथि (Tithi)</dt><dd>{r.tithi.pakshaHi} {r.tithi.hi} · {r.tithi.paksha} {r.tithi.name}<small className="pn-sub">{t(r.tithi.start)} से {t(tithiEnd)} तक</small></dd></div>
              <div><dt>नक्षत्र (Nakshatra)</dt><dd>{r.nakshatra.hi} · {r.nakshatra.name}<small className="pn-sub">{t(r.nakshatra.end)} तक</small></dd></div>
              <div><dt>सूर्योदय (Sunrise)</dt><dd>{t(r.sunrise)}</dd></div>
              <div><dt>सूर्यास्त (Sunset)</dt><dd>{t(r.sunset)}</dd></div>
              <div><dt>चंद्रोदय (Moonrise)</dt><dd>{t(r.moonrise)}</dd></div>
              <div><dt>राहु काल (Rahu Kaal)</dt><dd>{span(r.rahu)}</dd></div>
              <div><dt>गुलिक काल (Gulika)</dt><dd>{span(r.gulika)}</dd></div>
              <div><dt>यमगण्ड (Yamaganda)</dt><dd>{span(r.yama)}</dd></div>
              <div><dt>अभिजित मुहूर्त (Abhijit)</dt><dd>{span(r.abhijit)}</dd></div>
              <div><dt>ब्रह्म मुहूर्त (Brahma Muhurta)</dt><dd>{span(r.brahma)}</dd></div>
            </dl>
            <p className="hint">तिथि और नक्षत्र सूर्योदय के समय की हैं। Tithi and nakshatra are those running at sunrise.</p>
          </>;
        })()}
        {data && <p className="hint pn-note">समय भारतीय मानक समय (IST) में हैं और दूसरे पंचांगों से लगभग एक मिनट अलग हो सकते हैं। शुभ कार्य के लिए अपने पंडित से पक्का करें। Times are in IST and may differ by about a minute from other panchangs. For an important muhurat, confirm with your pandit.</p>}
      </div>
    </form>
  );
}
