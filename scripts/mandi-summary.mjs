// Mandi bhav ke raw records (data.gov.in / AGMARKNET) se chhota summary banata hai. Sirf ganit: koi network ya key nahi.
// Har record: { state, district, market, commodity, variety, grade, arrival_date 'dd/mm/yyyy', min_price, max_price, modal_price } (Rs per quintal).
const num = v => (v === '' || v == null ? NaN : Number(v));
const median = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
const iso = d => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(d)); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };

export function summarise(records, { minCrop = 30, maxCrops = 60, kind = 'full' } = {}) {
  // Sirf wahi taareekh jo sabse zyada records ki ho; baaki taareekhen aur kharab rows gino aur hata do.
  const byDate = new Map();
  for (const r of records) { const d = iso(r.arrival_date); if (d) byDate.set(d, (byDate.get(d) ?? 0) + 1); }
  const date = [...byDate.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1))[0]?.[0] ?? '';
  let otherDates = 0, invalid = 0;
  const ok = [];
  for (const r of records) {
    if (iso(r.arrival_date) !== date) { otherDates++; continue; }
    const lo = num(r.min_price), hi = num(r.max_price), mo = num(r.modal_price);
    if (!(lo > 0 && hi > 0 && mo > 0 && lo <= mo && mo <= hi) || !r.state || !r.commodity || !r.market) { invalid++; continue; }
    ok.push({ state: String(r.state).trim(), market: String(r.market).trim(), crop: String(r.commodity).trim(), lo, hi, mo });
  }
  const crops = new Map();
  for (const r of ok) {
    if (!crops.has(r.crop)) crops.set(r.crop, new Map());
    const st = crops.get(r.crop);
    if (!st.has(r.state)) st.set(r.state, []);
    st.get(r.state).push(r);
  }
  const out = {};
  const ranked = [...crops.entries()].map(([crop, st]) => [crop, [...st.values()].reduce((n, a) => n + a.length, 0), st]).filter(c => c[1] >= minCrop).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, maxCrops);
  for (const [crop, n, st] of ranked.sort((a, b) => a[0].localeCompare(b[0]))) {
    const states = [...st.entries()].map(([s, a]) => [s, a.length, Math.min(...a.map(x => x.lo)), median(a.map(x => x.mo)), Math.max(...a.map(x => x.hi))]).sort((a, b) => b[3] - a[3] || a[0].localeCompare(b[0]));
    out[crop] = { n, markets: new Set([...st.values()].flat().map(x => x.market)).size, states };
  }
  return {
    kind, date, rows: ok.length, markets: new Set(ok.map(r => r.market)).size, states: new Set(ok.map(r => r.state)).size,
    dropped: { otherDates, invalid }, crops: out,
  };
}
