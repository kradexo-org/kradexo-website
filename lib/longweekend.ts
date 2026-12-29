// Long weekend planner 2027: chhutti ki list, weekly off, aur bachi hui chhuttiyon ka sabse achha istemaal.
// Holiday dates SIRF Central Government ke official Office Memorandum se hain (DoPT, F. No.12/2/2023-JCA, July 2026,
// Annexure-I). Koi bhi taareekh yahan andaze se nahi likhi gayi. State sarkar, bank aur school ki apni suchiyaan hoti hain;
// unke liye user khud "Add holiday" se jodta hai.
export const YEAR = 2027;
export const SOURCE_URL = 'https://dopt.gov.in/static/uploads/2026/08/2ffd159748162a48c025f7e6ca5807d5.pdf';
export const SOURCE_NAME = 'DoPT Office Memorandum F. No. 12/2/2023-JCA (July 2026), Annexure I';

export type Hol = {
  id: string; name: string; date: string; day: string;
  moon?: boolean;      // taareekh chaand dikhne par ek din badal sakti hai (OM para 5.1, 5.2)
  optional?: boolean;  // Delhi ke 17 mein hai, par Delhi ke bahar ke daftar ise 12 optional mein se chunte hain
};

// Annexure-I: Delhi / New Delhi ke Central Government offices (17). `day` OM ke "Day" column se hai; test ise ganit se milata hai.
export const CENTRAL: Hol[] = [
  { id: 'republic', name: 'Republic Day', date: '2027-01-26', day: 'Tue' },
  { id: 'fitr', name: "Id-ul-Fitr", date: '2027-03-10', day: 'Wed', moon: true },
  { id: 'holi', name: 'Holi', date: '2027-03-23', day: 'Tue', optional: true },
  { id: 'goodfriday', name: 'Good Friday', date: '2027-03-26', day: 'Fri' },
  { id: 'ramnavami', name: 'Ram Navami', date: '2027-04-15', day: 'Thu', optional: true },
  { id: 'mahavir', name: 'Mahavir Jayanti', date: '2027-04-19', day: 'Mon' },
  { id: 'zuha', name: 'Id-ul-Zuha (Bakrid)', date: '2027-05-17', day: 'Mon', moon: true },
  { id: 'buddha', name: 'Buddha Purnima', date: '2027-05-20', day: 'Thu' },
  { id: 'muharram', name: 'Muharram', date: '2027-06-16', day: 'Wed', moon: true },
  { id: 'independence', name: 'Independence Day', date: '2027-08-15', day: 'Sun' },
  { id: 'milad', name: 'Id-e-Milad (Prophet Mohammad\u2019s Birthday)', date: '2027-08-15', day: 'Sun', moon: true },
  { id: 'janmashtami', name: 'Janmashtami (Vaishnav)', date: '2027-08-25', day: 'Wed', optional: true },
  { id: 'gandhi', name: 'Mahatma Gandhi\u2019s Birthday', date: '2027-10-02', day: 'Sat' },
  { id: 'dussehra', name: 'Dussehra (Vijaya Dashmi)', date: '2027-10-09', day: 'Sat' },
  { id: 'diwali', name: 'Diwali (Deepavali)', date: '2027-10-29', day: 'Fri' },
  { id: 'nanak', name: 'Guru Nanak\u2019s Birthday', date: '2027-11-14', day: 'Sun' },
  { id: 'christmas', name: 'Christmas Day', date: '2027-12-25', day: 'Sat' },
];

export type WeeklyOff = 'sat-sun' | 'sun' | 'alt-sat';
export const WEEKLY: [WeeklyOff, string][] = [
  ['sat-sun', 'Saturday and Sunday off'],
  ['sun', 'Only Sunday off'],
  ['alt-sat', 'Sunday and 2nd & 4th Saturday off'],
];

export const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad = (n: number) => String(n).padStart(2, '0');

// Din ginti: 1970-01-01 se din, taaki jod-ghata saaf rahe aur time zone ka asar na ho.
export const dn = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
export const iso = (n: number) => { const t = new Date(n * 86400000); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };
export const weekday = (n: number) => new Date(n * 86400000).getUTCDay();
export const label = (n: number, year = false) => { const t = new Date(n * 86400000); return `${DOW[t.getUTCDay()]} ${t.getUTCDate()} ${MONTH[t.getUTCMonth()].slice(0, 3)}${year ? ' ' + t.getUTCFullYear() : ''}`; };

export function isWeeklyOff(n: number, w: WeeklyOff): boolean {
  const wd = weekday(n);
  if (wd === 0) return true;
  if (wd !== 6 || w === 'sun') return false;
  if (w === 'sat-sun') return true;
  const date = new Date(n * 86400000).getUTCDate();
  return (date >= 8 && date <= 14) || (date >= 22 && date <= 28);
}

// Saal ke dono taraf ek hafta+ jodte hain taaki 1 Jan aur 31 Dec ke aas-paas ke weekend bhi sahi jud sakein.
// Un dino par sirf weekly off maana jaata hai; unka koi holiday hum nahi jaante.
const START = dn(`${YEAR - 1}-12-14`);
const END = dn(`${YEAR + 1}-01-09`);
const Y0 = dn(`${YEAR}-01-01`);
const Y1 = dn(`${YEAR}-12-31`);
export const inYear = (n: number) => n >= Y0 && n <= Y1;

export type Kind = 'work' | 'weekly' | 'holiday' | 'leave';
export type Break = { start: number; end: number; length: number; leave: number[]; holidays: { date: number; name: string }[]; weekly: number };
export type Plan = {
  from: number; kinds: Kind[]; names: Map<number, string[]>;
  baseline: Break[]; planned: Break[]; leaveDays: number[]; longest: number;
};
export type Extra = { date: string; name: string };

function runs(off: boolean[]): [number, number][] {
  const out: [number, number][] = [];
  let s = -1;
  for (let i = 0; i <= off.length; i++) {
    if (i < off.length && off[i]) { if (s < 0) s = i; } else if (s >= 0) { out.push([s, i - 1]); s = -1; }
  }
  return out;
}

export type Style = 'value' | 'longest';
export const STYLES: [Style, string][] = [
  ['value', 'Best value: most days off for the leaves, in several breaks'],
  ['longest', 'One longest break'],
];

// 'value' style ka DP: har kaam-wala din ke liye tay karta hai ki leave lein ya nahi. Score har lagataar chhutti (run) par:
// 4 ya zyada din ka break poori lambai ginta hai, chhota break kuchh nahi (isliye 3 din ke weekend mein ek leave jodna aur
// do chhutti ke beech ek din ka gap bharna sabse pehle chuna jaata hai). R se lambi run ko R hi ginte hain.
function chooseLeave(off: boolean[], can: boolean[], L: number): boolean[] {
  const n = off.length, R = 40, W = R + 1, U = L + 1;
  const f = Array.from({ length: W }, (_, r) => (r >= 4 ? r : 0));
  const g = new Int32Array((n + 1) * U * W);
  const at = (i: number, u: number, r: number) => (i * U + u) * W + r;
  for (let u = 0; u < U; u++) for (let r = 0; r < W; r++) g[at(n, u, r)] = f[r];
  for (let i = n - 1; i >= 0; i--) {
    for (let u = 0; u < U; u++) {
      for (let r = 0; r < W; r++) {
        const next = Math.min(r + 1, R);
        let best: number;
        if (off[i]) best = g[at(i + 1, u, next)];
        else {
          best = f[r] + g[at(i + 1, u, 0)];
          if (can[i] && u < L) best = Math.max(best, g[at(i + 1, u + 1, next)]);
        }
        g[at(i, u, r)] = best;
      }
    }
  }
  const take = new Array<boolean>(n).fill(false);
  let u = 0, r = 0;
  for (let i = 0; i < n; i++) {
    const next = Math.min(r + 1, R);
    if (off[i]) { r = next; continue; }
    const work = f[r] + g[at(i + 1, u, 0)];
    if (can[i] && u < L && g[at(i + 1, u + 1, next)] > work) { take[i] = true; u++; r = next; } else r = 0;
  }
  return take;
}

// 'longest': ek hi sabse lamba break, seedha hal (do pointer). Jo din leave nahi ho sakta (saal ke bahar ka kaam ka din) window mein nahi aa sakta.
function longestWindow(off: boolean[], can: boolean[], L: number): boolean[] {
  const n = off.length, take = new Array<boolean>(n).fill(false);
  let best = 0, bestCost = 0, bestA = 0, a = 0, cost = 0;
  for (let b = 0; b < n; b++) {
    if (!off[b] && !can[b]) { a = b + 1; cost = 0; continue; }
    if (!off[b]) cost++;
    while (cost > L) { if (!off[a]) cost--; a++; }
    const len = b - a + 1;
    if (len > best || (len === best && cost < bestCost)) { best = len; bestCost = cost; bestA = a; }
  }
  for (let i = bestA; i < bestA + best; i++) if (!off[i]) take[i] = true;
  return take;
}

export function buildPlan(weekly: WeeklyOff, holidays: { date: string; name: string }[], leaves: number, style: Style = 'value'): Plan {
  const n = END - START + 1;
  const names = new Map<number, string[]>();
  for (const h of holidays) { const d = dn(h.date); if (inYear(d)) names.set(d, [...(names.get(d) ?? []), h.name]); }
  const kinds: Kind[] = [], base: boolean[] = [], can: boolean[] = [];
  for (let i = 0; i < n; i++) {
    const d = START + i;
    const wk = isWeeklyOff(d, weekly), hol = names.has(d);
    kinds.push(wk ? 'weekly' : hol ? 'holiday' : 'work');
    base.push(wk || hol);
    can.push(!wk && !hol && inYear(d));
  }
  const L = Math.max(0, Math.min(40, Math.floor(leaves)));
  const take = L === 0 ? new Array<boolean>(n).fill(false) : style === 'longest' ? longestWindow(base, can, L) : chooseLeave(base, can, L);
  const leaveDays: number[] = [];
  take.forEach((t, i) => { if (t) { kinds[i] = 'leave'; leaveDays.push(START + i); } });

  const make = (off: boolean[], keep: (b: Break) => boolean): Break[] => runs(off).map(([a, b]) => {
    const days = Array.from({ length: b - a + 1 }, (_, k) => START + a + k);
    return {
      start: START + a, end: START + b, length: b - a + 1,
      leave: days.filter(d => kinds[d - START] === 'leave'),
      holidays: days.filter(d => names.has(d)).flatMap(d => names.get(d)!.map(name => ({ date: d, name }))),
      weekly: days.filter(d => isWeeklyOff(d, weekly)).length,
    };
  }).filter(b => b.length >= 3 && b.end >= Y0 && b.start <= Y1 && keep(b));

  const baseline = make(base, () => true);
  const all = base.map((o, i) => o || take[i]);
  const planned = make(all, b => b.leave.length > 0);
  const longest = Math.max(0, ...make(all, () => true).map(b => b.length));
  return { from: START, kinds, names, baseline, planned, leaveDays, longest };
}

// ---- .ics ----
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = '', bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > 73) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; } else { cur += ch; bytes += b; }
  }
  out.push(cur);
  return out.join('\r\n');
}
export type IcsEvent = { start: number; end: number; summary: string; description?: string };
export function toIcs(events: IcsEvent[], now = new Date()): string {
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
  const ymd = (n: number) => iso(n).replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kradexo//Long Weekend Planner 2027//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Holidays and leave 2027'];
  events.forEach((e, i) => {
    lines.push('BEGIN:VEVENT', `UID:kx-lw-${ymd(e.start)}-${i}@kradexo.com`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(e.start)}`, `DTEND;VALUE=DATE:${ymd(e.end + 1)}`, `SUMMARY:${esc(e.summary)}`);
    if (e.description) lines.push(`DESCRIPTION:${esc(e.description)}`);
    lines.push('TRANSP:TRANSPARENT', 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

// Lagataar dino ko ek tukde mein jodta hai (leave ke dino ko ek event banane ke liye).
export function groupDays(days: number[]): [number, number][] {
  const out: [number, number][] = [];
  for (const d of [...days].sort((a, b) => a - b)) {
    const last = out[out.length - 1];
    if (last && d === last[1] + 1) last[1] = d; else out.push([d, d]);
  }
  return out;
}
