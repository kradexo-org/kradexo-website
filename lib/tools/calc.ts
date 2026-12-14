// Tools ka saara hisaab yahan: koi DOM nahi, isliye test seedha chalta hai.

export const round = (n: number, d = 2) => Math.round((n + Number.EPSILON) * 10 ** d) / 10 ** d;
export const inNumber = (n: number, d = 2) => round(n, d).toLocaleString('en-IN');
export const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function removeLineBreaks(text: string, keepParagraphs: boolean, joinHyphens: boolean) {
  let t = text.replace(/\r\n?/g, '\n');
  if (joinHyphens) t = t.replace(/(\p{L})-\n(\p{L})/gu, '$1$2');
  const flat = (s: string) => s.replace(/\s*\n\s*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim();
  return keepParagraphs ? t.split(/\n\s*\n/).map(flat).filter(Boolean).join('\n\n') : flat(t);
}

/** Seconds (10 digit) ya milliseconds (13 digit) dono. */
export function fromUnix(input: string): Date | null {
  const s = input.trim();
  if (!/^-?\d+$/.test(s)) return null;
  const d = new Date(Math.abs(Number(s)) >= 1e11 ? Number(s) : Number(s) * 1000);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function sip(monthly: number, annualRate: number, years: number) {
  const n = Math.round(years * 12);
  const r = annualRate / 1200;
  // Kist mahine ki shuruaat mein (annuity due), jaisa SIP calculators maante hain.
  const value = r === 0 ? monthly * n : monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  return { invested: monthly * n, value, gain: value - monthly * n };
}

export function emi(principal: number, annualRate: number, months: number) {
  const r = annualRate / 1200;
  const payment = r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months));
  return { payment, total: payment * months, interest: payment * months - principal };
}

export function water(kg: number, exerciseMinutes: number, hot: boolean) {
  const extra = (exerciseMinutes / 30) * 350 + (hot ? 500 : 0);
  return { low: (kg * 30 + extra) / 1000, high: (kg * 35 + extra) / 1000 };
}

export function percentChange(from: number, to: number) {
  return from === 0 ? null : ((to - from) / Math.abs(from)) * 100;
}

export const PASSWORD_SETS = { lower: 'abcdefghijkmnopqrstuvwxyz', upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ', digits: '23456789', symbols: '!@#$%^&*-_=+?' };

/** random(n) 0..n-1 deta hai. Har chune hue set ka kam se kam ek akshar aata hai. */
export function password(length: number, sets: string[], random: (n: number) => number) {
  if (!sets.length) return '';
  const all = sets.join('');
  const chars = sets.map(s => s[random(s.length)]);
  while (chars.length < length) chars.push(all[random(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) { const j = random(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.slice(0, length).join('');
}

export function secureRandom(n: number) {
  const limit = Math.floor(0x100000000 / n) * n; // bias na ho
  const box = new Uint32Array(1);
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return box[0] % n;
}

export function profit(cost: number, price: number) {
  const p = price - cost;
  return { profit: p, margin: price ? (p / price) * 100 : 0, markup: cost ? (p / cost) * 100 : 0 };
}

const EN_ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const HI = 'शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे'.split(' ');

/** Indian system: crore, lakh, thousand, hundred. n: 0 se 999 crore crore tak ka poora number. */
export function indianWords(n: number, lang: 'en' | 'hi'): string {
  if (n === 0) return lang === 'en' ? 'zero' : HI[0];
  const two = (x: number) => (lang === 'hi' ? HI[x] : x < 20 ? EN_ONES[x] : `${EN_TENS[Math.floor(x / 10)]}${x % 10 ? `-${EN_ONES[x % 10]}` : ''}`);
  const names = lang === 'en' ? ['crore', 'lakh', 'thousand', 'hundred'] : ['करोड़', 'लाख', 'हज़ार', 'सौ'];
  const parts: string[] = [];
  let rest = n;
  const crore = Math.floor(rest / 1e7); rest %= 1e7;
  if (crore) parts.push(`${indianWords(crore, lang)} ${names[0]}`);
  for (const [size, name] of [[1e5, names[1]], [1e3, names[2]], [100, names[3]]] as const) {
    const q = Math.floor(rest / size); rest %= size;
    if (q) parts.push(`${two(q)} ${name}`);
  }
  if (rest) parts.push(two(rest));
  return parts.join(' ');
}

export const table = (n: number, upto: number) => Array.from({ length: upto }, (_, i) => `${n} × ${i + 1} = ${n * (i + 1)}`);

export const hashTitle = (title: string, limit: number) => (title.length <= limit ? title : `${title.slice(0, limit - 1).trimEnd()}…`);

/** Bigha ka naap square metre mein, sirf jahan sarkari source mila. */
export const BIGHA = { assam: 1338.7, bengal: 14400 * 0.09290304, punjab: 3025 * 0.83612736 };
export const ACRE_M2 = 4046.8564224;
export const bighaToAcre = (bigha: number, m2PerBigha: number) => (bigha * m2PerBigha) / ACRE_M2;

/** Nutrient (kg) se urea (46% N), DAP (18-46-0) aur MOP (60% K2O). */
export function fertilizer(n: number, p: number, k: number) {
  const dap = p / 0.46;
  return { dap, urea: Math.max(0, n - dap * 0.18) / 0.46, mop: k / 0.6, extraN: Math.max(0, dap * 0.18 - n) };
}

export function fuel(km: number, kmPerLitre: number, price: number, people: number) {
  const litres = km / kmPerLitre;
  return { litres, cost: litres * price, each: (litres * price) / Math.max(1, people) };
}

function zoneOffset(at: number, zone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at).map(x => [x.type, Number(x.value)]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(at / 1000) * 1000;
}
/** "2026-12-14T18:00" jo `zone` ki ghadi ka time hai -> asli pal. */
export function fromZone(local: string, zone: string): Date | null {
  const guess = Date.parse(`${local}:00Z`);
  if (Number.isNaN(guess)) return null;
  const first = guess - zoneOffset(guess, zone);
  return new Date(guess - zoneOffset(first, zone));
}
export const inZone = (at: Date, zone: string) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);

/** "2 cup atta" ya "1 1/2 tsp" ke shuru ka number factor se guna karta hai. */
export function scaleLine(line: string, factor: number) {
  return line.replace(/^(\s*[-•]?\s*)(\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+)/, (_, lead, num: string) => {
    const value = num.split(/\s+/).reduce((sum, part) => { const [a, b] = part.split('/'); return sum + (b ? Number(a) / Number(b) : Number(a)); }, 0);
    return `${lead}${round(value * factor, 2)}`;
  });
}

/** Do tareekh (YYYY-MM-DD) ke beech poore saal, mahine, din. */
export function age(birth: string, on: string) {
  const a = new Date(`${birth}T00:00:00Z`), b = new Date(`${on}T00:00:00Z`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || a > b) return null;
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  const step = (m: number) => {
    const d = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + m, 1));
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(a.getUTCDate(), last));
    return d;
  };
  if (step(months) > b) months--;
  return { years: Math.floor(months / 12), months: months % 12, days: Math.round((b.getTime() - step(months).getTime()) / 864e5), totalDays: Math.round((b.getTime() - a.getTime()) / 864e5) };
}

function luminance(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return x === null || y === null ? null : (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// Kruti Dev 010 ke akshar -> Unicode. Aadhe akshar + 'k' (ा) = poora akshar.
const KRUTI: Record<string, string> = {
  'bZ': 'ई', '[': 'ख्', '?': 'घ्', '.': 'ण्', '/': 'ध्', "'": 'श्', '"': 'ष्', '{': 'क्ष्', '¶': 'फ्', 'H': 'भ्', 'F': 'थ्',
  'd': 'क', 'D': 'क्', 'x': 'ग', 'X': 'ग्', '³': 'ङ', 'p': 'च', 'P': 'च्', 'N': 'छ', 't': 'ज', 'T': 'ज्', '>': 'झ', '÷': 'झ्', '¥': 'ञ',
  'V': 'ट', 'B': 'ठ', 'M': 'ड', '<': 'ढ', 'r': 'त', 'R': 'त्', 'n': 'द', 'u': 'न', 'U': 'न्', 'i': 'प', 'I': 'प्', 'Q': 'फ',
  'c': 'ब', 'C': 'ब्', 'e': 'म', 'E': 'म्', ';': 'य', '¸': 'य्', 'j': 'र', 'y': 'ल', 'Y': 'ल्', 'G': 'ळ', 'o': 'व', 'O': 'व्',
  'l': 'स', 'L': 'स्', 'g': 'ह', 'º': 'ह्', 'K': 'ज्ञ', 'J': 'श्र', '=': 'त्र', '«': 'त्र्', '|': 'द्य', 'Ø': 'क्र', 'Ý': 'फ्र',
  '}': 'द्व', ')': 'द्ध', 'Ù': 'त्त', 'ä': 'क्त', '–': 'दृ', 'à': 'ह्न', 'ã': 'ह्म', '#': 'रु', ':': 'रू', 'ô': 'क्क', 'æ': 'द्र', 'í': 'द्द',
  'v': 'अ', 'b': 'इ', 'm': 'उ', 'Å': 'ऊ', ',': 'ए', '_': 'ऋ',
  'k': 'ा', 'h': 'ी', 'q': 'ु', 'w': 'ू', '`': 'ृ', 's': 'े', 'S': 'ै', 'a': 'ं', '¡': 'ँ', '%': 'ः', 'W': 'ॅ', '~': '्', '+': '़',
  'z': '्र', 'ª': '्र', 'f': '\u0001', 'Z': '\u0002',
  'A': '।', '&': '-', '\\': '?', '-': '.', '¼': '(', '½': ')', ']': ',', '@': '/', '^': '‘', '*': '’', 'Þ': '“', 'ß': '”',
};

const CONSONANT = '[क-हक़-य़]़?';
export function krutiToUnicode(input: string) {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const pair = input.slice(i, i + 2);
    if (KRUTI[pair]) { out += KRUTI[pair]; i++; } else out += KRUTI[input[i]] ?? input[i];
  }
  return out
    .replace(/्ा/g, '')
    .replace(/अा/g, 'आ').replace(/आे/g, 'ओ').replace(/आै/g, 'औ').replace(/अो/g, 'ओ').replace(/अौ/g, 'औ')
    .replace(/ाे/g, 'ो').replace(/ाै/g, 'ौ').replace(/एे/g, 'ऐ')
    // choti i: font mein akshar se pehle, Unicode mein baad mein
    .replace(new RegExp(`\u0001((?:${CONSONANT}्)*${CONSONANT})`, 'g'), '$1ि')
    // reph: font mein akshar ke baad, Unicode mein pehle
    .replace(new RegExp(`((?:${CONSONANT}्)*${CONSONANT}[ा-ौ]*)\u0002`, 'g'), 'र्$1')
    .replace(/\u0001/g, 'ि').replace(/\u0002/g, 'र्');
}
