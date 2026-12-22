// Har tool ka apna chhota animated chitran (banner mein). 100x100, safed lakeerein.
// Class: s = ghoomta, b = upar-neeche, g = badhta, d = khud banti lakeer, k = jhilmil, w = jhoolta, f = halka bhara hua.
const t = (x: number, y: number, s: string, size = 18, cls = '') => `<text x="${x}" y="${y}" font-size="${size}" class="${cls}">${s}</text>`;
const d = (path: string, cls = '') => `<path d="${path}" class="${cls}"${cls.includes('d') ? ' pathLength="100"' : ''}/>`;
const c = (x: number, y: number, r: number, cls = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const r = (x: number, y: number, w: number, h: number, cls = '', delay = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="${cls}" style="animation-delay:${delay}s"/>`;
const ring = (n: number, radius: number, size: number) => Array.from({ length: n }, (_, i) => c(Math.round(50 + radius * Math.cos((i / n) * 6.283)), Math.round(50 + radius * Math.sin((i / n) * 6.283)), size, 'f')).join('');

export const ILLUS: Record<string, string> = {
  // ghar ke calculator
  concrete: `<g class="s">${d('M30 30l40 8-6 34-32-4z')}${c(46, 48, 3, 'f')}${c(56, 58, 2, 'f')}</g>${d('M12 84h76', 'd')}${d('M68 62q8 8 6 20', 'd')}`,
  gravel: `${c(30, 74, 11, 'f b')}${c(54, 78, 8, 'f')}${c(74, 72, 13, 'f b')}${c(46, 40, 6, 'f b')}${c(64, 26, 4, 'f b')}`,
  paver: `${r(10, 52, 26, 16, 'f k')}${r(40, 52, 26, 16, 'f k', 0.3)}${r(70, 52, 20, 16, 'f k', 0.6)}${r(24, 72, 26, 16, 'f k', 0.9)}${r(54, 72, 26, 16, 'f k', 1.2)}`,
  mulch: `${d('M50 80V40', 'd')}<g class="w">${d('M50 52C30 52 24 36 26 28c16 0 26 10 24 24z', 'f')}${d('M50 44c2-18 16-26 26-24 0 16-10 26-26 24z', 'f')}</g>${d('M14 84q18-10 36 0t36 0')}`,
  fence: `${[14, 32, 50, 68].map(x => d(`M${x} 84V34l7-10 7 10v50z`, 'f')).join('')}${d('M8 48h84M8 70h84', 'd')}`,
  'retaining-wall': `${r(10, 68, 25, 16, 'f g')}${r(38, 68, 25, 16, 'f g', 0.2)}${r(66, 68, 24, 16, 'f g', 0.4)}${r(24, 50, 25, 16, 'f g', 0.6)}${r(52, 50, 25, 16, 'f g', 0.8)}${r(38, 32, 25, 16, 'f g', 1)}`,
  paint: `<g class="w">${r(20, 18, 46, 20, 'f')}${d('M66 28h10v18H46v12')}${r(40, 58, 12, 26)}</g>${d('M10 90q20-8 40 0t40 0', 'd')}`,
  flooring: `${r(8, 30, 52, 12, 'f g')}${r(64, 30, 28, 12, 'f g', 0.2)}${r(8, 46, 30, 12, 'f g', 0.4)}${r(42, 46, 50, 12, 'f g', 0.6)}${r(8, 62, 46, 12, 'f g', 0.8)}${r(58, 62, 34, 12, 'f g', 1)}`,
  baseboard: `${d('M14 16v62h74', 'd')}${r(20, 62, 66, 12, 'f')}${d('M20 88h66M20 84v8M86 84v8')}`,
  'board-and-batten': `${r(12, 16, 76, 68)}${[22, 40, 58, 76].map((x, i) => r(x - 3, 16, 7, 68, 'f g', i * 0.2)).join('')}${d('M12 38h76', 'd')}`,
  // topic wale tools
  'unix-timestamp-converter': `${c(50, 50, 32)}<g class="s">${d('M50 50V26')}</g>${d('M50 50l16 8')}${t(26, 96, '17:00', 14)}`,
  'remove-line-breaks': `${d('M14 26h60', 'd')}${d('M14 40h46', 'd')}${d('M14 54h64', 'd')}<g class="b">${d('M80 62v10H30l10-8m-10 8l10 8')}</g>`,
  'sip-calculator': `${r(12, 66, 14, 18, 'f g')}${r(32, 54, 14, 30, 'f g', 0.3)}${r(52, 40, 14, 44, 'f g', 0.6)}${r(72, 22, 14, 62, 'f g', 0.9)}${d('M14 52L40 38l18 6L84 10m-14 0h14v14', 'd')}`,
  'water-intake-calculator': `${d('M28 24l8 62h28l8-62z')}${d('M33 54q9-7 17 0t17 0l-4 30H37z', 'f k')}<g class="b">${d('M50 6c6 9 8 12 8 16a8 8 0 0 1-16 0c0-4 2-7 8-16z', 'f')}</g>`,
  'qr-code-generator': `${r(10, 10, 22, 22)}${r(17, 17, 8, 8, 'f')}${r(68, 10, 22, 22)}${r(75, 17, 8, 8, 'f')}${r(10, 68, 22, 22)}${r(17, 75, 8, 8, 'f')}${r(44, 44, 8, 8, 'f k')}${r(58, 58, 8, 8, 'f k', 0.3)}${r(74, 70, 8, 8, 'f k', 0.6)}${r(44, 74, 8, 8, 'f k', 0.9)}${r(70, 44, 8, 8, 'f k', 1.2)}`,
  'qr-code-scanner': `${d('M10 28V10h18M72 10h18v18M90 72v18H72M28 90H10V72')}${r(22, 22, 16, 16)}${r(26, 26, 6, 6, 'f')}${r(62, 22, 16, 16)}${r(22, 62, 16, 16)}${r(52, 52, 8, 8, 'f k')}${r(66, 66, 8, 8, 'f k', 0.4)}<g class="b">${d('M8 50h84', 'd')}</g>`,
  'markdown-previewer': `${r(8, 18, 38, 64, 'f')}${t(14, 46, 'M', 18, 'k')}${d('M20 58h20', 'd')}${d('M20 68h14', 'd')}<g class="w">${r(54, 18, 38, 64)}</g>${d('M60 32h26', 'd')}${d('M60 44h20')}${d('M60 56h24')}<g class="b">${d('M38 88l6 6 6-6')}</g>`,
  'regex-tester': `${t(6, 44, '/.*/', 26, 'k')}${d('M10 62h22', 'd')}<g class="b">${r(38, 54, 30, 14, 'f')}</g>${d('M74 62h16', 'd')}${t(14, 90, '\\d+', 16)}${d('M56 84l8 6 14-14', 'd')}`,
  'aes-encryption-decryption': `<g class="w">${d('M38 44V34a12 12 0 0 1 24 0v10')}${r(30, 44, 40, 32, 'f')}</g>${t(8, 30, '01', 12, 'k')}${t(76, 30, '10', 12, 'k')}${t(14, 92, 'AES', 14)}${d('M58 88h28l-6-6m6 6l-6 6', 'd')}`,
  'password-generator': `<g class="w">${d('M34 46V32a16 16 0 0 1 32 0v14')}${r(24, 46, 52, 40, 'f')}</g>${t(32, 72, '✱✱✱', 14, 'k')}`,
  'percentage-calculator': `<g class="s">${c(50, 50, 34, 'd')}</g>${t(34, 64, '%', 40, 'b')}`,
  'jpg-to-png-converter': `${r(8, 22, 38, 46, 'f')}${t(14, 52, 'JPG', 13)}${r(54, 36, 38, 46)}${t(60, 66, 'PNG', 13)}<g class="b">${d('M46 30h18l-7-7m7 7l-7 7')}</g>`,
  'png-to-jpg-converter': `${r(8, 22, 38, 46, 'f')}${t(14, 52, 'PNG', 13)}${r(54, 36, 38, 46)}${t(60, 66, 'JPG', 13)}<g class="b">${d('M46 30h18l-7-7m7 7l-7 7')}</g>`,
  'cgpa-to-percentage-calculator': `<g class="b">${d('M50 22L10 40l40 18 40-18z', 'f')}${d('M28 50v18c12 10 32 10 44 0V50')}</g>${d('M90 40v24', 'd')}${t(34, 96, '9.5', 16)}`,
  'ekadashi-dates': `${d('M50 14l8 18 18 4-14 14 4 20-16-10-16 10 4-20-14-14 18-4z', 'f')}${d('M14 86h72', 'd')}`,
  'purnima-amavasya-dates': `${c(32, 50, 20, 'f')}<g class="s">${c(72, 50, 20)}</g>${d('M72 30a20 20 0 0 1 0 40', 'd')}${d('M12 86h76', 'd')}`,
  'pradosh-sankashti-dates': `${d('M50 12L22 80h56z', 'f')}${c(50, 56, 5, 'k')}${d('M30 88h40', 'd')}${d('M50 12v-0', '')}`,
  'naam-rashi': `<g class="s">${r(14, 22, 72, 56)}</g>${d('M26 44h48M26 58h30', 'd')}${c(70, 66, 5, 'f')}`,
  'rashi-calculator': `<g class="s">${c(50, 50, 32)}</g>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => c(Math.round(50 + 32 * Math.cos(i / 12 * 6.283)), Math.round(50 + 32 * Math.sin(i / 12 * 6.283)), 2.5, i === 3 ? 'f' : '')).join('')}${d('M40 58a14 14 0 1 0 14-18a10 10 0 0 1-14 18z', 'f')}`,
  'hindu-calendar': `${r(14, 18, 72, 68)}${d('M14 36h72', 'd')}${d('M32 12v12M68 12v12')}${[0, 1, 2].map(i => [0, 1, 2].map(j => c(30 + i * 20, 50 + j * 13, 3.5, (i + j) % 3 === 0 ? 'f' : '')).join('')).join('')}`,
  'aaj-ka-panchang': `${r(14, 22, 72, 62)}${d('M14 40h72', 'd')}${d('M32 14v14M68 14v14')}<g class="k">${c(50, 62, 11, 'f')}</g>${d('M58 54a11 11 0 1 0 0 16a8 8 0 0 1 0-16z', '')}`,
  'rahu-kaal-today': `<g class="s">${c(50, 50, 30)}</g>${d('M50 50V28')}${d('M50 50l16 10')}<g class="b">${d('M50 12v8M88 50h-8M12 50h8M50 88v-8', '')}</g>${c(50, 50, 3, 'f')}`,
  'choghadiya-today': `${[0, 1, 2, 3, 4, 5, 6, 7].map(i => r(10 + i * 10, 76 - [14, 30, 22, 40, 12, 34, 26, 18][i], 7, [14, 30, 22, 40, 12, 34, 26, 18][i], 'f g', i * 0.15)).join('')}${d('M8 80h84', 'd')}`,
  'jaap-counter': `<g class="s">${ring(18, 36, 4)}</g>${d('M32 58q18 16 36 0z', 'f')}<g class="w">${d('M50 30c10 12 10 24 0 24s-10-12 0-24z', 'f k')}</g>`,
  'number-to-words-indian': `${t(16, 40, '₹ 1,25,000', 16)}<g class="b">${d('M50 46v14m-7-7l7 7 7-7')}</g>${d('M14 72h72', 'd')}${d('M20 84h54', 'd')}`,
  'multiplication-table': `${r(14, 14, 34, 34, 'f k')}${r(52, 14, 34, 34, 'f k', 0.4)}${r(14, 52, 34, 34, 'f k', 0.8)}${r(52, 52, 34, 34, 'f k', 1.2)}${t(24, 38, '2', 20)}${t(62, 38, '×', 22)}${t(24, 76, '9', 20)}${t(62, 76, '18', 18)}`,
  'profit-margin-calculator': `<g class="w">${d('M14 46l34-32h36v36L52 82z', 'f')}${c(70, 28, 6)}</g>${d('M16 88l26-18 16 8 28-24', 'd')}`,
  'youtube-title-length-checker': `${r(10, 16, 80, 48, 'f')}${d('M42 28l22 12-22 12z', 'k')}${d('M12 76h70', 'd')}${d('M12 88h44', 'd')}`,
  'bigha-to-acre-converter': `${d('M10 36l40-18 40 18v34L50 90 10 70z', 'd')}${d('M30 27v52M50 36v54M70 27v52')}<g class="b">${d('M50 30c-8-10-8-20 0-20s8 10 0 20z', 'f')}</g>`,
  'npk-fertilizer-calculator': `${d('M26 34h48l6 52H20zM32 34l6-14h24l6 14')}${t(30, 66, 'NPK', 18)}<g class="w">${d('M50 20c0-10 8-16 16-14 0 9-8 15-16 14z', 'f')}</g>`,
  'fuel-cost-calculator': `${r(16, 20, 40, 66, 'f')}${r(24, 28, 24, 18)}${d('M56 40h12v34a7 7 0 0 0 14 0V34L70 22', 'd')}<g class="b">${d('M36 58c6 8 8 11 8 14a8 8 0 0 1-16 0c0-3 2-6 8-14z', 'f')}</g>`,
  'time-zone-converter': `${c(50, 50, 34)}${d('M16 50h68M50 16c-22 20-22 48 0 68M50 16c22 20 22 48 0 68')}<g class="s">${c(50, 6, 5, 'f')}${c(50, 94, 3, 'f')}</g>`,
  'recipe-scaler': `${d('M20 46h60v26a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14zM12 46h76')}${d('M38 36q-7-8 0-14t0-14', 'b')}${d('M52 36q-7-8 0-14t0-14', 'k')}${d('M66 36q-7-8 0-14t0-14', 'b')}`,
  'wedding-budget-calculator': `<g class="w">${c(38, 58, 22)}${c(62, 58, 22)}</g>${d('M62 36l-8-12h16z', 'f k')}${t(30, 98, '₹', 16, 'b')}${t(64, 98, '♥', 16, 'b')}`,
  'krutidev-to-unicode-converter': `${t(8, 46, 'fgUnh', 22)}<g class="b">${d('M50 52v14m-7-7l7 7 7-7')}</g>${t(22, 94, 'हिन्दी', 24, 'k')}`,
  'spin-wheel': `<g class="s">${c(50, 52, 34)}${d('M50 18v68M16 52h68M26 28l48 48M74 28L26 76')}${c(50, 52, 8, 'f')}</g>${d('M42 4h16l-8 16z', 'f')}`,
  'meta-tag-length-checker': `${d('M12 24h52', 'd')}${d('M12 38h70', 'd')}${d('M12 50h60', 'd')}<g class="b">${c(56, 66, 18)}${d('M69 79l17 15')}</g>`,
  'color-contrast-checker': `${c(50, 50, 32)}${d('M50 18a32 32 0 0 1 0 64z', 'f')}<g class="s">${c(50, 8, 5, 'f')}${c(92, 50, 4)}${c(8, 50, 3, 'f')}</g>`,
  // games
  'bagh-chal': `${r(14, 14, 72, 72)}${d('M14 50h72M50 14v72M14 14l72 72M86 14L14 86', 'd')}${c(14, 14, 7, 'f b')}${c(86, 14, 7, 'f k')}${c(50, 50, 9, 'f w')}`,
  nonogram: [0, 1, 2, 3].map(y => [0, 1, 2, 3].map(x => r(16 + x * 18, 16 + y * 18, 15, 15, (x + y * 3) % 3 ? 'f k' : '', ((x * y) % 5) * 0.35)).join('')).join(''),
};
