import type { CSSProperties } from 'react';
import { HOME_META } from '@/lib/meta';
import { CATEGORIES, GAMES, ITEMS, LIVE_TOPICS, TOPICS, groupsOf } from '@/lib/site';
import { groupColours, resolveTheme } from '@/lib/themes';
import { GUIDES } from '@/lib/guides';
import { Icon } from '@/components/Icons';
import { ToolCard } from '@/components/ToolCard';

export const metadata = HOME_META;

const n = (i: number) => ({ '--i': i }) as CSSProperties;
const tint = (section: string, topic?: string, group?: string) => groupColours(section, topic, group) as CSSProperties;
const glyphs = (topic: string) => resolveTheme('tools', topic).glyphs.split(' ').slice(0, 2);
const POPULAR = ['concrete', 'paint', 'board-and-batten', 'json-formatter', 'sip-calculator', 'jaap-counter', 'password-generator', 'spin-wheel'];
const FLOATING = ['slab', 'braces', 'diya', 'rupee', 'leaf', 'game'];
const item = (slug: string) => ITEMS.find(i => i.slug === slug)!;

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="aurora a" aria-hidden="true" /><span className="aurora b" aria-hidden="true" /><span className="aurora c" aria-hidden="true" />
        <span className="gridlines" aria-hidden="true" />
        <span className="floaters" aria-hidden="true">{FLOATING.map((f, i) => <span key={f} style={n(i)}><Icon name={f} /></span>)}</span>
        <div className="container">
          <span className="pill"><i aria-hidden="true" />Free tools · no sign-up</span>
          <h1>{['Free', 'online', 'tools', 'that'].map((w, i) => <span key={w} className="word" style={n(i)}>{`${w} `}</span>)}<span className="word grad">just work</span></h1>
          <p className="lead">Calculators, converters, games and guides. What you type stays in your browser.</p>
          <span className="search-ring">
            <button type="button" className="hero-search" data-search>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <span>Search free tools</span><kbd>Ctrl K</kbd>
            </button>
          </span>
          <nav className="tabs-row" aria-label="Sections">
            <a className="chip" href="#tools">Tools</a><a className="chip" href="#games">Games</a><a className="chip" href="#apps">Apps</a><a className="chip" href="#guides">Guides</a>
          </nav>
        </div>
      </section>

      <section className="container block anchor" id="tools">
        <div className="group-head"><h2>Tools by category</h2><a href="/tools">All tools →</a></div>
        <ul className="tiles topics-grid">
          {LIVE_TOPICS.map(t => (
            <li key={t}><a className="tile" href={TOPICS[t].href} style={tint('tools', t)}>
              {glyphs(t).map((g, i) => <i key={i} className="glyph" aria-hidden="true">{g}</i>)}
              <span className="dot"><Icon name={TOPICS[t].icon} /></span>
              <b>{TOPICS[t].name}</b>
              <small>{groupsOf(t).join(' · ')}</small>
            </a></li>
          ))}
        </ul>
      </section>

      <section className="container block">
        <h2>Popular tools</h2>
        <div className="grid">{POPULAR.map(s => <ToolCard key={s} item={item(s)} />)}</div>
      </section>

      <section className="container block anchor" id="games">
        <div className="group-head"><h2>Games</h2><a href="/games">All games →</a></div>
        <ul className="tiles">
          {GAMES.map(g => (
            <li key={g.href}><a className="tile" href={g.href} style={tint('games', undefined, g.group)}>
              <span className="dot"><Icon name={g.icon} /></span><b>{g.name}</b><small>{g.group}</small>
            </a></li>
          ))}
        </ul>
      </section>

      <section className="container block anchor" id="apps">
        <h2>Apps &amp; extensions</h2>
        <div className="cats">
          {CATEGORIES.filter(c => !c.href).map(c => (
            <div key={c.name} className="card cat soon"><span className="icon"><Icon name={c.icon} /></span><h3>{c.name}</h3><p>{c.blurb}</p><span className="count">Coming soon</span></div>
          ))}
        </div>
      </section>

      <section className="container block anchor" id="guides">
        <div className="group-head"><h2>Guides</h2><a href="/guides">All guides →</a></div>
        <ul className="tiles">
          {GUIDES.map(g => (
            <li key={g.slug}><a className="tile" href={`/guides/${g.topic}/${g.slug}`} style={tint('tools', g.topic)}>
              <span className="dot"><Icon name={TOPICS[g.topic].icon} /></span><b>{g.title}</b><small>{TOPICS[g.topic].name}</small>
            </a></li>
          ))}
        </ul>
      </section>
    </>
  );
}
