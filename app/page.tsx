import type { CSSProperties } from 'react';
import { HOME_META } from '@/lib/meta';
import { CATEGORIES, ITEMS, TOPICS } from '@/lib/site';
import { TopicPanels } from '@/components/TopicPanels';
import { Icon } from '@/components/Icons';

export const metadata = HOME_META;

const n = (i: number) => ({ '--i': i }) as CSSProperties;
const QUICK = [['Concrete', 'concrete'], ['Paint', 'paint'], ['Fence', 'fence'], ['JSON', 'json-formatter']];
const FLOATING = ['slab', 'braces', 'roller', 'fence', 'leaf', 'ruler'];
const item = (slug: string) => ITEMS.find(i => i.slug === slug)!;

export default function Home() {
  const topics = Object.keys(TOPICS);
  return (
    <>
      <section className="hero">
        <span className="aurora a" aria-hidden="true" /><span className="aurora b" aria-hidden="true" /><span className="aurora c" aria-hidden="true" />
        <span className="gridlines" aria-hidden="true" />
        <span className="floaters" aria-hidden="true">{FLOATING.map((f, i) => <span key={f} style={n(i)}><Icon name={f} /></span>)}</span>
        <div className="container">
          <span className="pill"><i aria-hidden="true" />Free tools · no sign-up</span>
          <h1>{['Free', 'online', 'tools', 'that'].map((w, i) => <span key={w} className="word" style={n(i)}>{`${w} `}</span>)}<span className="word grad">just work</span></h1>
          <p className="lead">Measure, calculate and format in seconds. What you type stays in your browser.</p>
          <span className="search-ring">
            <button type="button" className="hero-search" data-search>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <span>Search free tools</span><kbd>Ctrl K</kbd>
            </button>
          </span>
          <div className="quick">Try: {QUICK.map(([label, slug]) => <a key={slug} href={item(slug).href}>{label}</a>)}</div>
        </div>
      </section>

      {ITEMS.length >= 50 && <section className="container block stats" data-reveal="">
        <div><b data-count={ITEMS.length}>{ITEMS.length}</b><span>free tools</span></div>
        <div><b data-count={topics.length}>{topics.length}</b><span>topics</span></div>
        <div><b>0</b><span>sign-ups needed</span></div>
        <div><b><em data-count="100">100</em>%</b><span>free to use</span></div>
      </section>}

      <section className="container block">
        <h2 data-reveal="">Explore Kradexo</h2>
        <div className="cats">
          {CATEGORIES.map(c => {
            const inner = (
              <>
                <span className="icon"><Icon name={c.icon} /></span>
                <h3>{c.name}</h3><p>{c.blurb}</p>
                <span className="count">{c.name === 'Tools' ? 'Browse tools →' : c.href ? 'Play now →' : 'Coming soon'}</span>
              </>
            );
            return c.href
              ? <a key={c.name} className="card cat" href={c.href} data-reveal="">{inner}</a>
              : <div key={c.name} className="card cat soon" data-reveal="">{inner}</div>;
          })}
        </div>
      </section>

      <section className="container block">
        <div className="group-head" data-reveal=""><h2>Browse tools by topic</h2><a href="/tools">All tools →</a></div>
        <TopicPanels />
      </section>

      <section className="container block">
        <h2 data-reveal="">How it works</h2>
        <ol className="steps">
          <li data-reveal=""><h3>Pick a tool</h3><p>Search or browse by topic. No account, no email.</p></li>
          <li data-reveal="" style={n(1)}><h3>Type or paste</h3><p>Results update as you go, right in your browser.</p></li>
          <li data-reveal="" style={n(2)}><h3>Use the result</h3><p>Copy it, print it or save it.</p></li>
        </ol>
      </section>

      <section className="container block">
        <div className="cta-band" data-reveal="">
          <h2>More tools are on the way</h2>
          <p>Every tool is simple to use and free to start.</p>
          <a className="btn" href="/tools">Browse all tools</a>
        </div>
      </section>
    </>
  );
}
