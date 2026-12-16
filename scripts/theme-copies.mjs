// Calculator aur Bagh Chal pages doosre repo se copy hote hain. Copy ke BAAD ye chalao:
//   node scripts/theme-copies.mjs
// Har page mein us topic ka rang aur background art jodta hai. Dobara chalane par purana block badal jaata hai.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolveTheme } from '../lib/themes.ts';
import { TIPS } from '../lib/tips.ts';
import { bannerArt, bannerStyle, themeCss } from '../lib/art.ts';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const icons = Object.fromEntries([...read('components/Icons.tsx').matchAll(/^\s+(\w+): '([^']+)',$/gm)].map(m => [m[1], m[2]]));
const meta = read('lib/site.ts');
const groupOf = slug => new RegExp(`home\\('${slug}', '(\\w+)'`).exec(meta)?.[1];

function block(th, topic, slug) {
  const css = themeCss(th);
  const art = Array.from({ length: 10 }, (_, i) => `<span style="--i:${i};--x:${(i * 41 + 4) % 96}%;--y:${(i * 29 + 12) % 88}%"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[th.motifs[i % th.motifs.length]]}"/></svg></span>`).join('');
  return { head: `<!--kx-theme--><style>${css}</style><!--/kx-theme-->`, body: `<!--kx-art--><div class="backdrop ${th.pattern} ${th.anim}" data-topic="${topic}" aria-hidden="true">${art}</div><!--/kx-art-->` };
}

function apply(file, th, topic, slug) {
  const { head, body } = block(th, topic);
  // pehle purana banner hatao, phir naya lagao
  const bare = read(file).replace(/<!--kx-banner-->[\s\S]*?<!--\/kx-banner-open-->/g, '').replace(/<!--kx-banner-end-->[\s\S]*?<!--\/kx-banner-->/g, '');
  const open = `<!--kx-banner--><div class="banner scene-${th.scene}" style="${bannerStyle(th)}">${bannerArt(th, slug)}<div class="banner-text"><!--/kx-banner-open-->`;
  const close = '<!--kx-banner-end--></div></div><!--/kx-banner-->';
  // calculator: heading se badges tak; Bagh Chal: heading aur lead
  const block_ = bare.includes('class="hd"') ? /<div class="hd">[\s\S]*?<ul class="badges">[\s\S]*?<\/ul>/ : /<h1>[\s\S]*?<p class="lead">[\s\S]*?<\/p>/;
  if (!block_.test(bare)) throw new Error(`no heading block in ${file}`);
  const list = TIPS[slug];
  const tipsHtml = list ? '<!--kx-tips--><section class="tips" id="tips"><h2>Tips &amp; tricks</h2><ul>' + list.map(x => '<li>' + x.replace(/&/g, '&amp;') + '</li>').join('') + '</ul></section><!--/kx-tips-->' : '';
  const html = bare.replace(/<!--kx-tips-->[\s\S]*?<!--\/kx-tips-->/g, '').replace('<h2>Questions and answers</h2>', () => tipsHtml + '<h2>Questions and answers</h2>').replace(block_, m => open + m + close)
    .replace(/<!--kx-theme-->[\s\S]*?<!--\/kx-theme-->/g, '')
    .replace(/<!--kx-art-->[\s\S]*?<!--\/kx-art-->/g, '')
    .replace(/<!--kx-manifest-->[\s\S]*?<!--\/kx-manifest-->/g, '')
    .replace('</head>', () => `<!--kx-manifest--><link rel="manifest" href="/manifests/tool-${slug}.webmanifest"><!--/kx-manifest-->${head}</head>`)
    .replace(/<body[^>]*>/, m => m + body)
    .replace(/<!--kx-tool--><script>[\s\S]*?<\/script><!--\/kx-tool-->|<script src="\/static-tool\.js"><\/script>/g, '')
    // inline, taaki header pehle paint se pehle ban jaye (alag file laane mein page khisakta tha)
    .replace('</main>', () => `</main><!--kx-tool--><script>${read('scripts/static-tool.js')}</script><!--/kx-tool-->`);
  writeFileSync(new URL(`../${file}`, import.meta.url), html);
}

let count = 0;
for (const name of readdirSync(new URL('../public/home/', import.meta.url))) {
  if (!name.endsWith('-calculator.html')) continue;
  const slug = name.replace('-calculator.html', '');
  apply(`public/home/${name}`, resolveTheme('tools', 'home', groupOf(slug), slug), 'home', slug);
  count++;
}
// Bagh Chal ka apna generator purane pate likhta hai: copy par naye pate aur group wala breadcrumb
const bagh = 'public/games/bagh-chal.html';
writeFileSync(new URL(`../${bagh}`, import.meta.url), read(bagh)
  .replaceAll('/games/board/bagh-chal', '/games/bagh-chal')
  .replace(/<section class="tips" id="tips">(<h2>Tips &amp; tricks<\/h2>[\s\S]*?)<\/section>/, '$1')
  .replace(/<h2( id="tips")?>(Strategy tips|Tips &amp; tricks)<\/h2>([\s\S]*?)<h2>Questions<\/h2>/, (_, a, b, mid) => '<section class="tips" id="tips"><h2>Tips &amp; tricks</h2>' + mid + '</section><h2>Questions</h2>')
  .replace('<a href="/games">Games</a> / <span aria-current="page">', '<a href="/games">Games</a> / <span>Board</span> / <span aria-current="page">'));
apply(bagh, resolveTheme('games', undefined, 'Board'), 'games', 'bagh-chal');
console.log(`themed ${count} calculators and Bagh Chal`);
