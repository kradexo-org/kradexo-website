// Panchang ka hisaab: sunrise/sunset, tithi, nakshatra, Rahu Kaal, Choghadiya.
// Sab kuch browser mein, astronomy-engine se (sun aur moon ki asli sthiti). Samay Bharat ke hain (IST).
// Tithi aur nakshatra "udaya" niyam se: jo sunrise ke samay chal rahi ho, wahi us din ki maani jaati hai.
import * as A from 'astronomy-engine';

export type City = { slug: string; name: string; hi: string; lat: number; lon: number; elev: number };

export const CITIES: City[] = [
  { slug: 'delhi', name: 'New Delhi', hi: 'नई दिल्ली', lat: 28.6139, lon: 77.209, elev: 216 },
  { slug: 'mumbai', name: 'Mumbai', hi: 'मुंबई', lat: 19.076, lon: 72.8777, elev: 14 },
  { slug: 'kolkata', name: 'Kolkata', hi: 'कोलकाता', lat: 22.5726, lon: 88.3639, elev: 9 },
  { slug: 'chennai', name: 'Chennai', hi: 'चेन्नई', lat: 13.0827, lon: 80.2707, elev: 6 },
  { slug: 'bengaluru', name: 'Bengaluru', hi: 'बेंगलुरु', lat: 12.9716, lon: 77.5946, elev: 920 },
  { slug: 'hyderabad', name: 'Hyderabad', hi: 'हैदराबाद', lat: 17.385, lon: 78.4867, elev: 542 },
  { slug: 'ahmedabad', name: 'Ahmedabad', hi: 'अहमदाबाद', lat: 23.0225, lon: 72.5714, elev: 53 },
  { slug: 'pune', name: 'Pune', hi: 'पुणे', lat: 18.5204, lon: 73.8567, elev: 560 },
  { slug: 'jaipur', name: 'Jaipur', hi: 'जयपुर', lat: 26.9124, lon: 75.7873, elev: 431 },
  { slug: 'lucknow', name: 'Lucknow', hi: 'लखनऊ', lat: 26.8467, lon: 80.9462, elev: 123 },
  { slug: 'kanpur', name: 'Kanpur', hi: 'कानपुर', lat: 26.4499, lon: 80.3319, elev: 126 },
  { slug: 'varanasi', name: 'Varanasi', hi: 'वाराणसी', lat: 25.3176, lon: 82.9739, elev: 80 },
  { slug: 'patna', name: 'Patna', hi: 'पटना', lat: 25.5941, lon: 85.1376, elev: 53 },
  { slug: 'bhopal', name: 'Bhopal', hi: 'भोपाल', lat: 23.2599, lon: 77.4126, elev: 527 },
  { slug: 'indore', name: 'Indore', hi: 'इंदौर', lat: 22.7196, lon: 75.8577, elev: 553 },
  { slug: 'nagpur', name: 'Nagpur', hi: 'नागपुर', lat: 21.1458, lon: 79.0882, elev: 310 },
  { slug: 'chandigarh', name: 'Chandigarh', hi: 'चंडीगढ़', lat: 30.7333, lon: 76.7794, elev: 321 },
  { slug: 'noida', name: 'Noida', hi: 'नोएडा', lat: 28.5355, lon: 77.391, elev: 200 },
  { slug: 'ghaziabad', name: 'Ghaziabad', hi: 'गाज़ियाबाद', lat: 28.6692, lon: 77.4538, elev: 214 },
  { slug: 'surat', name: 'Surat', hi: 'सूरत', lat: 21.1702, lon: 72.8311, elev: 13 },
];

export const IST_MS = 5.5 * 3600e3;
const HOUR = 3600e3;
const MIN = 60e3;

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
const TITHIS_HI = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'];
export const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
export const NAKSHATRAS_HI = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'];

export type Tithi = { num: number; name: string; hi: string; paksha: 'Shukla' | 'Krishna'; pakshaHi: string; start: number; end: number };
export type Nakshatra = { index: number; name: string; hi: string; end: number };
export type Span = { start: number; end: number };
export type Choghadiya = { name: string; hi: string; kind: 'good' | 'neutral' | 'bad'; start: number; end: number };

// Tithi 1-30. 1-14 Shukla, 15 Purnima, 16-29 Krishna, 30 Amavasya.
export function tithiName(num: number) {
  if (num === 15) return { name: 'Purnima', hi: 'पूर्णिमा', paksha: 'Shukla' as const, pakshaHi: 'शुक्ल' };
  if (num === 30) return { name: 'Amavasya', hi: 'अमावस्या', paksha: 'Krishna' as const, pakshaHi: 'कृष्ण' };
  const i = (num - 1) % 15;
  const shukla = num < 15;
  return { name: TITHIS[i], hi: TITHIS_HI[i], paksha: shukla ? ('Shukla' as const) : ('Krishna' as const), pakshaHi: shukla ? 'शुक्ल' : 'कृष्ण' };
}

// Lahiri ayanamsa: J2000 par 23.8531 degree, lagbhag 50.29 arc-second saal badhta hai.
export function ayanamsa(t: Date) {
  const years = (t.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86400e3);
  return 23.8531 + years * (50.29 / 3600);
}

const norm = (x: number) => ((x % 360) + 360) % 360;
export const moonSidereal = (t: Date) => norm(A.EclipticGeoMoon(t).lon - ayanamsa(t));
const NAK = 360 / 27;

// Us din ke IST adhi-raat ka instant (UTC milliseconds)
export const istMidnight = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) - IST_MS;
export const weekdayOf = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();

function riseSet(body: A.Body, c: City, dir: 1 | -1, from: number, days = 1) {
  const obs = new A.Observer(c.lat, c.lon, c.elev);
  const t = A.SearchRiseSet(body, obs, dir, new Date(from), days);
  return t ? t.date.getTime() : null;
}

export function tithiAt(at: number): Tithi {
  const t = new Date(at);
  const num = Math.floor(A.MoonPhase(t) / 12) + 1;
  const hit = (deg: number, limit: number) => A.SearchMoonPhase(deg, t, limit)?.date.getTime() ?? NaN;
  const n = tithiName(num);
  return { num, ...n, start: hit(((num - 1) * 12) % 360, -2), end: hit((num * 12) % 360, 2) };
}

export function nakshatraAt(at: number): Nakshatra {
  const index = Math.floor(moonSidereal(new Date(at)) / NAK) % 27;
  // Aage badho jab tak nakshatra badal jaaye, phir seconds tak bisect
  let lo = at;
  let hi = at;
  const step = 20 * MIN;
  for (let i = 0; i < 100; i++) {
    hi = lo + step;
    if (Math.floor(moonSidereal(new Date(hi)) / NAK) % 27 !== index) break;
    lo = hi;
  }
  while (hi - lo > 1000) {
    const mid = (lo + hi) / 2;
    if (Math.floor(moonSidereal(new Date(mid)) / NAK) % 27 === index) lo = mid;
    else hi = mid;
  }
  return { index, name: NAKSHATRAS[index], hi: NAKSHATRAS_HI[index], end: Math.round(hi) };
}

// Rahu Kaal, Gulika aur Yamaganda: din ko 8 barabar hisson mein baanto; weekday se hissa tay hota hai (1-8).
//                       Sun Mon Tue Wed Thu Fri Sat
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];
const YAMA_PART = [5, 4, 3, 2, 1, 7, 6];
const part = (rise: number, set: number, n: number): Span => {
  const seg = (set - rise) / 8;
  return { start: rise + seg * (n - 1), end: rise + seg * n };
};

// Choghadiya: 7 naam ek chakra mein. Din aur raat ke 8-8 hisse.
const CHOG = [
  ['Udveg', 'उद्वेग', 'bad'],
  ['Chal', 'चर', 'neutral'],
  ['Labh', 'लाभ', 'good'],
  ['Amrit', 'अमृत', 'good'],
  ['Kaal', 'काल', 'bad'],
  ['Shubh', 'शुभ', 'good'],
  ['Rog', 'रोग', 'bad'],
] as const;
//                          Sun Mon Tue Wed Thu Fri Sat
const CHOG_START = [0, 3, 6, 2, 5, 1, 4];
export function choghadiya(weekday: number, rise: number, set: number, nextRise: number) {
  const make = (from: number, to: number, first: number, step: number): Choghadiya[] =>
    Array.from({ length: 8 }, (_, i) => {
      const [name, hi, kind] = CHOG[(first + step * i + 70) % 7];
      return { name, hi, kind, start: from + ((to - from) / 8) * i, end: from + ((to - from) / 8) * (i + 1) };
    });
  const first = CHOG_START[weekday];
  return { day: make(rise, set, first, 1), night: make(set, nextRise, (first + 5) % 7, 5) };
}

export type PanchangDay = {
  y: number; m: number; d: number; weekday: number; city: City;
  sunrise: number; sunset: number; nextSunrise: number; moonrise: number | null; moonset: number | null;
  tithi: Tithi; nakshatra: Nakshatra;
  rahu: Span; gulika: Span; yama: Span; abhijit: Span; brahma: Span;
  choghadiya: { day: Choghadiya[]; night: Choghadiya[] };
};

export function panchang(c: City, y: number, m: number, d: number): PanchangDay {
  const start = istMidnight(y, m, d);
  const sunrise = riseSet(A.Body.Sun, c, 1, start)!;
  const sunset = riseSet(A.Body.Sun, c, -1, sunrise)!;
  const nextSunrise = riseSet(A.Body.Sun, c, 1, sunrise + 6 * HOUR)!;
  const weekday = weekdayOf(y, m, d);
  const dayLen = sunset - sunrise;
  const muhurta = dayLen / 15;
  return {
    y, m, d, weekday, city: c, sunrise, sunset, nextSunrise,
    moonrise: riseSet(A.Body.Moon, c, 1, start),
    moonset: riseSet(A.Body.Moon, c, -1, start),
    tithi: tithiAt(sunrise),
    nakshatra: nakshatraAt(sunrise),
    rahu: part(sunrise, sunset, RAHU_PART[weekday]),
    gulika: part(sunrise, sunset, GULIKA_PART[weekday]),
    yama: part(sunrise, sunset, YAMA_PART[weekday]),
    abhijit: { start: sunrise + muhurta * 7, end: sunrise + muhurta * 8 },
    brahma: { start: sunrise - 96 * MIN, end: sunrise - 48 * MIN },
    choghadiya: choghadiya(weekday, sunrise, sunset, nextSunrise),
  };
}

// Samay ko IST mein dikhane ke liye ("07:10 AM"); agle din ka ho to "(agla din)"
export function fmtTime(ms: number | null, y: number, m: number, d: number, hour12 = true) {
  if (ms === null || Number.isNaN(ms)) return '—';
  const day0 = istMidnight(y, m, d);
  const txt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12 }).format(new Date(ms)).toUpperCase();
  const extra = ms >= day0 + 24 * HOUR ? ' (+1)' : ms < day0 ? ' (-1)' : '';
  return txt + extra;
}

// Hindu mahina. Amanta mahina naye chand se naye chand tak hota hai aur uska naam us saur rashi se aata hai
// jisme naye chand ke samay Surya ho. Agle naye chand tak rashi na badle to wo adhik mahina hai.
export const MONTHS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwina', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
export const MONTHS_HI = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];
const sunRashi = (t: Date) => Math.floor(norm(A.SunPosition(t).elon - ayanamsa(t)) / 30);
export function hinduMonth(at: number, krishna: boolean) {
  const t = new Date(at);
  const prev = A.SearchMoonPhase(0, t, -35)!.date;
  const next = A.SearchMoonPhase(0, new Date(at), 35)!.date;
  const r = sunRashi(prev);
  const adhika = r === sunRashi(next);
  const amanta = (r + 1) % 12; // adhik mahina ka naam agle nij mahine wala hi hota hai
  // Purnimanta mein Krishna paksha agle mahine ka hissa gina jata hai (Shukla paksha dono mein ek hi mahina)
  return { amanta, adhika, purnimanta: krishna && !adhika ? (amanta + 1) % 12 : amanta };
}

// Calendar ke grid ke liye halka hisaab: sirf sunrise, tithi aur mahina (poora panchang sirf chune hue din ka)
export function dayLite(c: City, y: number, m: number, d: number) {
  const sunrise = riseSet(A.Body.Sun, c, 1, istMidnight(y, m, d))!;
  const tithi = tithiAt(sunrise);
  return { sunrise, tithi, month: hinduMonth(sunrise, tithi.paksha === 'Krishna') };
}

// ---- Rashi (janm kundli ka seedha hissa): chandra rashi, nakshatra, pada aur naam ka pehla akshar ----
export const RASHIS = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
export const RASHIS_HI = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
export const RASHIS_WEST = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const RASHI_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const RASHI_LORDS_HI = ['मंगल', 'शुक्र', 'बुध', 'चंद्र', 'सूर्य', 'बुध', 'शुक्र', 'मंगल', 'गुरु', 'शनि', 'शनि', 'गुरु'];
const NAK_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const NAK_LORDS_HI = ['केतु', 'शुक्र', 'सूर्य', 'चंद्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध'];
// Har nakshatra ke chaar pada ke naam ke shuruaati akshar
export const NAAM_AKSHAR = [
  ['चू', 'चे', 'चो', 'ला'], ['ली', 'लू', 'ले', 'लो'], ['अ', 'ई', 'उ', 'ए'], ['ओ', 'वा', 'वी', 'वू'], ['वे', 'वो', 'का', 'की'], ['कू', 'घ', 'ङ', 'छ'],
  ['के', 'को', 'हा', 'ही'], ['हू', 'हे', 'हो', 'डा'], ['डी', 'डू', 'डे', 'डो'], ['मा', 'मी', 'मू', 'मे'], ['मो', 'टा', 'टी', 'टू'], ['टे', 'टो', 'पा', 'पी'],
  ['पू', 'ष', 'ण', 'ठ'], ['पे', 'पो', 'रा', 'री'], ['रू', 'रे', 'रो', 'ता'], ['ती', 'तू', 'ते', 'तो'], ['ना', 'नी', 'नू', 'ने'], ['नो', 'या', 'यी', 'यू'],
  ['ये', 'यो', 'भा', 'भी'], ['भू', 'धा', 'फा', 'ढा'], ['भे', 'भो', 'जा', 'जी'], ['खी', 'खू', 'खे', 'खो'], ['गा', 'गी', 'गू', 'गे'], ['गो', 'सा', 'सी', 'सू'],
  ['से', 'सो', 'दा', 'दी'], ['दू', 'थ', 'झ', 'ञ'], ['दे', 'दो', 'चा', 'ची'],
];

// Janm ke samay (IST) par chandra aur surya ki sthiti. Time zone: IST (UTC+5:30).
export function birthRashi(y: number, m: number, d: number, hh: number, mm: number) {
  const at = Date.UTC(y, m - 1, d, hh, mm) - IST_MS;
  const t = new Date(at);
  const moon = moonSidereal(t);
  const sun = norm(A.SunPosition(t).elon - ayanamsa(t));
  const rashi = Math.floor(moon / 30);
  const nak = Math.floor(moon / NAK);
  const pada = Math.floor((moon - nak * NAK) / (NAK / 4)) + 1;
  const tithi = tithiAt(at);
  return {
    at, moon, rashi, rashiName: RASHIS[rashi], rashiHi: RASHIS_HI[rashi], rashiWest: RASHIS_WEST[rashi], rashiLord: RASHI_LORDS[rashi], rashiLordHi: RASHI_LORDS_HI[rashi],
    nakshatra: nak, nakshatraName: NAKSHATRAS[nak], nakshatraHi: NAKSHATRAS_HI[nak], pada, nakLord: NAK_LORDS[nak % 9], nakLordHi: NAK_LORDS_HI[nak % 9],
    akshar: NAAM_AKSHAR[nak][pada - 1], aksharAll: NAAM_AKSHAR[nak],
    sunRashi: Math.floor(sun / 30), degInRashi: moon - rashi * 30, tithi,
  };
}
// Chandra kab agli rashi mein jata hai (jaanch ke liye)
export function moonRashiChange(from: number) {
  const r0 = Math.floor(moonSidereal(new Date(from)) / 30);
  let t = from;
  while (Math.floor(moonSidereal(new Date(t)) / 30) === r0) t += 10 * MIN;
  let lo = t - 10 * MIN, hi = t;
  while (hi - lo > 1000) { const mid = (lo + hi) / 2; if (Math.floor(moonSidereal(new Date(mid)) / 30) === r0) lo = mid; else hi = mid; }
  return Math.round(hi);
}
