import type { Theme } from './themes';
import { ILLUS } from './illus.ts';

const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const spot = (i: number) => `--i:${i};--x:${(i * 37 + 3) % 95}%;--y:${(i * 53 + 9) % 80}%`;

const SCENES: Record<Theme['scene'], () => string> = {
  rays: () => '<span class="fx-sun"></span><span class="fx-flame"></span>',
  wave: () => '<svg class="fx-ecg" viewBox="0 0 600 80" preserveAspectRatio="none"><path pathLength="100" d="M0 50H120L140 50L155 14L175 74L190 40L205 50H360L375 26L392 66L405 50H600"/></svg>',
  bars: () => `<span class="fx-bars">${many(14, i => `<i style="--i:${i};--h:${24 + ((i * 31) % 70)}%"></i>`)}</span>`,
  steam: () => `<span class="fx-steam">${many(6, i => `<i style="--i:${i}"></i>`)}</span>`,
  road: () => '<span class="fx-road"></span><span class="fx-wheelie">◎</span>',
  flight: () => '<span class="fx-trail"></span><span class="fx-flyer">✈</span>',
  bubbles: () => `<span class="fx-bubbles">${many(12, i => `<i style="${spot(i)}"></i>`)}</span>`,
  code: () => `<span class="fx-code">${many(5, i => `<i style="--i:${i};--w:${16 + ((i * 7) % 16)}%"></i>`)}</span>`,
  field: () => `<span class="fx-field">${many(28, i => `<i style="--i:${i};--h:${18 + ((i * 17) % 34)}px"></i>`)}</span>`,
  orbit: () => '<span class="fx-orbit a"></span><span class="fx-orbit b"></span>',
};

export function bannerArt(th: Theme, slug?: string) {
  const own = slug && ILLUS[slug] ? `<svg class="tool-art" data-tool="${slug}" viewBox="0 0 100 100">${ILLUS[slug]}</svg>` : '';
  const glyphs = th.glyphs.split(' ');
  return `<span class="fx-art" aria-hidden="true">${SCENES[th.scene]()}${many(9, i => `<b style="${spot(i)}">${glyphs[i % glyphs.length].replace(/</g, '&lt;')}</b>`)}${own}</span>`;
}

export const bannerStyle = (th: Theme) => `--from:${th.from};--to:${th.to}`;

/** Poore page ka rang: accent aur halka tinted background. */
export function themeCss(th: Theme) {
  const mix = (c: string, p: number, base: string) => `color-mix(in srgb,${c} ${p}%,${base})`;
  return `:root{--accent:${th.light};--accent-ink:#fff;--accent-soft:${mix(th.light, 14, 'transparent')};--glow:${th.glow};--bg:${mix(th.to, 10, '#fbfbfe')};--line:${mix(th.to, 22, '#e2e7f0')}}:root[data-theme=dark]{--accent:${th.dark};--accent-ink:#0a0f1c;--accent-soft:${mix(th.dark, 16, 'transparent')};--bg:${mix(th.from, 34, '#080b14')};--card:${mix(th.from, 28, '#121829')};--line:${mix(th.dark, 22, '#1c2338')}}`;
}
