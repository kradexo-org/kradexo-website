import type { CSSProperties } from 'react';
import { HOME_META } from '@/lib/meta';
import { FEATURED, ITEMS, TOPICS, type Topic } from '@/lib/site';
import { ToolCard } from '@/components/ToolCard';
import { Icon } from '@/components/Icons';

export const metadata = HOME_META;

const n = (i: number) => ({ '--i': i }) as CSSProperties;
const QUICK = [['Concrete', 'concrete'], ['Paint', 'paint'], ['Fence', 'fence'], ['JSON', 'json-formatter']];
const FLOATING = ['slab', 'braces', 'roller', 'fence', 'leaf', 'ruler'];
const CODE = ['{', '  "tool": "JSON Formatter",', '  "upload": false,', '  "views": ["tree", "table"],', '  "free": true', '}'];
const item = (slug: string) => ITEMS.find(i => i.slug === slug)!;

export default function Home() {
  const topics = Object.keys(TOPICS) as Topic[];
  return (
    <>
      <section className="hero">
        <span className="aurora a" aria-hidden="true" /><span className="aurora b" aria-hidden="true" /><span className="aurora c" aria-hidden="true" />
        <span className="gridlines" aria-hidden="true" />
        <span className="floaters" aria-hidden="true">{FLOATING.map((f, i) => <span key={f} style={n(i)}><Icon name={f} /></span>)}</span>
        <div className="container">
          <span className="pill"><i aria-hidden="true" />{`${ITEMS.length} free tools · no sign-up`}</span>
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

      <nav className="marquee" aria-label="All tools">
        <div className="track">
          <div>{ITEMS.map(i => <a key={i.slug} href={i.href}><Icon name={i.icon} />{i.name}</a>)}</div>
          {/* doosri copy sirf loop ke liye */}
          <div aria-hidden="true">{ITEMS.map(i => <a key={i.slug} href={i.href} tabIndex={-1}><Icon name={i.icon} />{i.name}</a>)}</div>
        </div>
      </nav>

      <section className="container block stats" data-reveal="">
        <div><b data-count={ITEMS.length}>{ITEMS.length}</b><span>free tools</span></div>
        <div><b data-count={topics.length}>{topics.length}</b><span>topics</span></div>
        <div><b>0</b><span>sign-ups needed</span></div>
        <div><b><em data-count="100">100</em>%</b><span>free to use</span></div>
      </section>

      <section className="container block">
        <h2 data-reveal="">Browse by topic</h2>
        <div className="topics">
          {topics.map(t => {
            const count = ITEMS.filter(i => i.topic === t).length;
            return (
              <a key={t} className={`card topic ${t}`} href={TOPICS[t].href} data-reveal="">
                <span className="art" aria-hidden="true">
                  {t === 'developer'
                    ? <span className="code">{CODE.map((line, i) => <span key={i} style={n(i)}>{line}</span>)}</span>
                    : <svg viewBox="0 0 240 150" fill="none"><path pathLength="1" d="M20 70L120 25l100 45-100 45z" /><path pathLength="1" d="M20 70v16l100 45 100-45V70M120 115v16" /><path pathLength="1" d="M53 55l100 45M87 40l100 45M53 85l100-45M87 100l100-45" /></svg>}
                </span>
                <span className="topic-text">
                  <span className={`icon ${t}`}><Icon name={TOPICS[t].icon} /></span>
                  <span><h3>{TOPICS[t].name}</h3><p>{TOPICS[t].blurb}</p><span className="count">{`${count} ${count === 1 ? 'tool' : 'tools'} →`}</span></span>
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="container block">
        <div className="group-head" data-reveal=""><h2>Featured tools</h2><a href="/tools">{`All ${ITEMS.length} tools →`}</a></div>
        <div className="grid">{FEATURED.map(s => <ToolCard key={s} item={item(s)} />)}</div>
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
