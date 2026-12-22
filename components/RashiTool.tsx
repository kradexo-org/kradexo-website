'use client';
import { useEffect, useMemo, useState } from 'react';
import type * as P from '@/lib/panchang';

// Janm ki tareekh aur samay se chandra rashi, nakshatra, pada aur naam ka pehla akshar
const KEY = 'kx-birth';
const hm = (ms: number) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));

export function RashiTool() {
  const [lib, setLib] = useState<typeof P | null>(null);
  const [date, setDate] = useState('2000-01-01');
  const [time, setTime] = useState('12:00');

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s?.date) setDate(s.date); if (s?.time) setTime(s.time); } catch {}
    import('@/lib/panchang').then(setLib);
  }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ date, time })); } catch {} }, [date, time]);

  const r = useMemo(() => {
    const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date), tm = /^(\d{2}):(\d{2})$/.exec(time);
    if (!lib || !dm || !tm) return null;
    const [y, mo, d, h, mi] = [dm[1], dm[2], dm[3], tm[1], tm[2]].map(Number);
    if (y < 1900 || y > 2100) return null;
    const b = lib.birthRashi(y, mo, d, h, mi);
    // Agar samay pata na ho: kya us din chandra do rashi mein rehta hai?
    const start = lib.birthRashi(y, mo, d, 0, 0), end = lib.birthRashi(y, mo, d, 23, 59);
    const change = start.rashi !== end.rashi ? lib.moonRashiChange(start.at) : null;
    return { b, y, mo, d, start, end, change };
  }, [lib, date, time]);

  return (
    <form className="tool-box pn rs" onSubmit={e => e.preventDefault()}>
      <div className="fields">
        <label><span>जन्म की तारीख (Date of birth)</span><input id="t-date" type="date" min="1900-01-01" max="2100-12-31" value={date} onChange={e => e.target.value && setDate(e.target.value)} /></label>
        <label><span>जन्म का समय, भारतीय समय (Time, IST)</span><input id="t-time" type="time" value={time} onChange={e => e.target.value && setTime(e.target.value)} /></label>
      </div>
      <div className="result" role="status" aria-live="polite">
        {!r || !lib ? <p className="hint">Loading…</p> : (() => {
          const b = r.b;
          return <>
            <p className="pn-head"><b>{b.rashiHi} राशि</b> · {b.rashiName}</p>
            <dl>
              <div><dt>चंद्र राशि (Moon sign)</dt><dd>{b.rashiHi} · {b.rashiName}<small className="pn-sub">स्वामी {b.rashiLordHi} · {b.degInRashi.toFixed(1)}° पर</small></dd></div>
              <div><dt>जन्म नक्षत्र (Nakshatra)</dt><dd>{b.nakshatraHi} · {b.nakshatraName} · पद {b.pada}<small className="pn-sub">नक्षत्र स्वामी {b.nakLordHi}</small></dd></div>
              <div><dt>नाम का पहला अक्षर (Name letter)</dt><dd>{b.akshar}<small className="pn-sub">इस नक्षत्र के चारों पद: {b.aksharAll.join(' · ')}</small></dd></div>
              <div><dt>तिथि (Tithi)</dt><dd>{b.tithi.pakshaHi} {b.tithi.hi} · {b.tithi.paksha} {b.tithi.name}</dd></div>
              <div><dt>सूर्य राशि (Sun sign, Vedic)</dt><dd>{lib.RASHIS_HI[b.sunRashi]} · {lib.RASHIS[b.sunRashi]}</dd></div>
            </dl>
            {r.change && <p className="hint">ध्यान दें: उस दिन चंद्रमा {hm(r.change)} बजे {r.start.rashiHi} से {r.end.rashiHi} राशि में जाता है। अगर जन्म का समय पक्का नहीं है तो पंडित से पूछें। On this date the Moon moves from {r.start.rashiName} to {r.end.rashiName} at {hm(r.change)} IST, so the exact time matters.</p>}
            <p className="hint pn-note">यह वैदिक (निरयन, लाहिड़ी अयनांश) गणना है, पश्चिमी सूर्य राशि से अलग। समय भारतीय मानक समय में दें। यह जानकारी के लिए है, भविष्यफल नहीं। This is the Vedic sidereal Moon sign (Lahiri ayanamsa), not the Western Sun sign. Enter the time in IST.</p>
          </>;
        })()}
      </div>
    </form>
  );
}
