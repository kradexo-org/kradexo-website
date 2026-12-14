// Calculator aur Bagh Chal pages doosre repo se copy hote hain. Copy ke BAAD ye chalao:
//   node scripts/theme-copies.mjs
// Har page mein us topic ka rang aur background art jodta hai. Dobara chalane par purana block badal jaata hai.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolveTheme } from '../lib/themes.ts';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const icons = Object.fromEntries([...read('components/Icons.tsx').matchAll(/^\s+(\w+): '([^']+)',$/gm)].map(m => [m[1], m[2]]));
const meta = read('lib/site.ts');
const groupOf = slug => new RegExp(`home\\('${slug}', '(\\w+)'`).exec(meta)?.[1];

function block(th, topic) {
  const soft = c => `color-mix(in srgb,${c} 13%,transparent)`;
  const css = `:root{--accent:${th.light};--accent-ink:#fff;--accent-soft:${soft(th.light)};--glow:${th.glow}}:root[data-theme=dark]{--accent:${th.dark};--accent-ink:#0a0f1c;--accent-soft:${soft(th.dark)}}`;
  const art = Array.from({ length: 10 }, (_, i) => `<span style="--i:${i};--x:${(i * 41 + 4) % 96}%;--y:${(i * 29 + 12) % 88}%"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[th.motifs[i % th.motifs.length]]}"/></svg></span>`).join('');
  return { head: `<!--kx-theme--><style>${css}</style><!--/kx-theme-->`, body: `<!--kx-art--><div class="backdrop ${th.pattern} ${th.anim}" data-topic="${topic}" aria-hidden="true">${art}</div><!--/kx-art-->` };
}

function apply(file, th, topic) {
  const { head, body } = block(th, topic);
  const html = read(file)
    .replace(/<!--kx-theme-->[\s\S]*?<!--\/kx-theme-->/g, '')
    .replace(/<!--kx-art-->[\s\S]*?<!--\/kx-art-->/g, '')
    .replace('</head>', () => `${head}</head>`)
    .replace(/<body[^>]*>/, m => m + body);
  writeFileSync(new URL(`../${file}`, import.meta.url), html);
}

let count = 0;
for (const name of readdirSync(new URL('../public/tools/home/', import.meta.url))) {
  if (!name.endsWith('-calculator.html')) continue;
  const slug = name.replace('-calculator.html', '');
  apply(`public/tools/home/${name}`, resolveTheme('tools', 'home', groupOf(slug), slug), 'home');
  count++;
}
apply('public/games/board/bagh-chal.html', resolveTheme('games', undefined, 'Board'), 'games');
console.log(`themed ${count} calculators and Bagh Chal`);
