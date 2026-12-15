import type { CSSProperties } from 'react';
import { HOME_META } from '@/lib/meta';
import { CATEGORIES, GAMES, GAMES_TOPIC, GAME_SHELVES, LIVE_TOPICS, TOPICS, groupsOf } from '@/lib/site';
import { ENTRIES, topicOf, type Entry } from '@/lib/entries';
import { groupColours, resolveTheme } from '@/lib/themes';
import { Icon } from '@/components/Icons';
import { EntryCard } from '@/components/EntryCard';

export const metadata = HOME_META;

const n = (i: number) => ({ '--i': i }) as CSSProperties;
const tint = (section: string, topic?: string, group?: string) => groupColours(section, topic, group) as CSSProperties;
const POPULAR = ['concrete', 'paint', 'board-and-batten', 'json-formatter', 'jaap-counter', 'bagh-chal', 'sooji-halwa-recipe', 'sip-calculator'];
// Naya item jodo to yahan upar likho.
const NEWEST = ['om-jai-jagdish-hare-aarti', 'nonogram', 'password-generator', 'spin-wheel'];
const FLOATING = ['slab', 'braces', 'diya', 'rupee', 'leaf', 'game'];
const bySlug = (slug: string) => ENTRIES.find(e => e.slug === slug)!;

function Tile({ href, name, icon, note, colours, glyphs = [] }: { href: string; name: string; icon: string; note: string; colours: CSSProperties; glyphs?: string[] }) {
  return (
    <li><a className="tile" href={href} style={colours}>
      {glyphs.map((g, i) => <i key={i} className="glyph" aria-hidden="true">{g}</i>)}
      <span className="dot"><Icon name={icon} /></span><b>{name}</b><small>{note}</small>
    </a></li>
  );
}
const entryTile = (e: Entry) => <Tile key={e.href} href={e.href} name={e.name} icon={e.icon} note={topicOf(e.topic).name} colours={e.type === 'game' ? tint('games', undefined, e.group) : tint('tools', e.topic, e.group)} />;
const Head = ({ title, href, label }: { title: string; href: string; label: string }) => <div className="group-head"><h2>{title}</h2><a href={href}>{label} →</a></div>;

export default function Home() {
  const tools = ENTRIES.filter(e => e.type === 'tool');
  const guides = ENTRIES.filter(e => e.type === 'guide');
  const games = ENTRIES.filter(e => e.type === 'game');
  const TYPES = [
    { href: '/tools', name: 'Tools', icon: 'sigma', note: tools.filter(e => POPULAR.includes(e.slug)).slice(0, 3).map(e => e.name.replace(' Calculator', '')).join(', '), colours: tint('tools', 'developer') },
    { href: '/games', name: 'Games', icon: 'game', note: games.map(e => e.name).join(', '), colours: tint('games') },
    { href: '/guides', name: 'Guides', icon: 'text', note: guides.slice(0, 3).map(e => e.name.replace(/ Recipe$/, '')).join(', '), colours: tint('tools', 'kitchen') },
  ];
  return (
    <>
      <section className="hero">
        <span className="aurora a" aria-hidden="true" /><span className="aurora b" aria-hidden="true" /><span className="aurora c" aria-hidden="true" />
        <span className="gridlines" aria-hidden="true" />
        <span className="scene3d" data-scene="#45d3f0,#f59e0b" aria-hidden="true" />
        <span className="floaters" aria-hidden="true">{FLOATING.map((f, i) => <span key={f} style={n(i)}><Icon name={f} /></span>)}</span>
        <div className="container">
          <span className="pill"><i aria-hidden="true" />Free tools · no sign-up</span>
          <h1>{['Free', 'online', 'tools', 'that'].map((w, i) => <span key={w} className="word" style={n(i)}>{`${w} `}</span>)}<span className="word grad">just work</span></h1>
          <p className="lead">Calculators, converters, games and guides. What you type stays in your browser.</p>
          <span className="search-ring">
            <button type="button" className="hero-search" data-search>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <span>Search tools, games and guides</span><kbd>Ctrl K</kbd>
            </button>
          </span>
          <div className="tabs-row" role="group" aria-label="Search by type">
            {[['tool', 'Tools'], ['game', 'Games'], ['guide', 'Guides']].map(([k, label]) => <button key={k} type="button" className="chip" data-search={k}>{label}</button>)}
          </div>
          <ul className="type-cards" aria-label="What is on Kradexo">
            {TYPES.map(t => <li key={t.name}><a className="tile" href={t.href} style={t.colours}><span className="dot"><Icon name={t.icon} /></span><b>{t.name}</b><small className="pv">{t.note}</small></a></li>)}
          </ul>
        </div>
      </section>

      <div className="views container">
        <fieldset className="view-switch">
          <legend className="vh">Browse</legend>
          <label><input type="radio" name="view" id="view-topic" defaultChecked />By topic</label>
          <label><input type="radio" name="view" id="view-type" />By type</label>
        </fieldset>

        <section className="view view-topic block">
          <h2>Pick a topic</h2>
          <ul className="tiles topics-grid">
            <Tile href={GAMES_TOPIC.href} name={GAMES_TOPIC.name} icon={GAMES_TOPIC.icon} note={GAME_SHELVES.filter(s => GAMES.some(g => g.group === s)).slice(0, 3).join(' · ')} colours={tint('games')} glyphs={['♟', '★']} />
            {LIVE_TOPICS.map(t => <Tile key={t} href={TOPICS[t].href} name={TOPICS[t].name} icon={TOPICS[t].icon} note={groupsOf(t).slice(0, 3).join(' · ')} colours={tint('tools', t)} glyphs={resolveTheme('tools', t).glyphs.split(' ').slice(0, 2)} />)}
          </ul>
        </section>

        <div className="view view-type">
          <fieldset className="type-tabs">
            <legend className="vh">Type</legend>
            <label><input type="radio" name="vt" id="vt-tools" defaultChecked />Tools</label>
            <label><input type="radio" name="vt" id="vt-games" />Games</label>
            <label><input type="radio" name="vt" id="vt-guides" />Guides</label>
          </fieldset>
          <section className="block vt vt-tools">
            <Head title="Tools" href="/tools" label="All tools" />
            <ul className="chips group-links">{LIVE_TOPICS.map(t => <li key={t}><a className="chip" href={TOPICS[t].href}>{TOPICS[t].name}</a></li>)}</ul>
            <div className="grid">{tools.filter(e => POPULAR.includes(e.slug)).map(e => <EntryCard key={e.href} entry={e} />)}</div>
          </section>
          <section className="block vt vt-games">
            <Head title="Games" href="/games" label="All games" />
            <ul className="tiles">{ENTRIES.filter(e => e.type === 'game').map(entryTile)}</ul>
          </section>
          <section className="block vt vt-guides">
            <Head title="Guides" href="/guides" label="All guides" />
            <ul className="tiles">{guides.map(entryTile)}</ul>
          </section>
        </div>
      </div>

      <section className="container block">
        <h2>Popular</h2>
        <div className="grid">{POPULAR.map(s => <EntryCard key={s} entry={bySlug(s)} />)}</div>
      </section>

      <section className="container block" id="newest">
        <h2>Newly added</h2>
        <ul className="tiles">{NEWEST.map(s => entryTile(bySlug(s)))}</ul>
      </section>

      <section className="container block" id="home-guides">
        <Head title="Latest guides" href="/guides" label="All guides" />
        <ul className="tiles">{guides.map(entryTile)}</ul>
      </section>

      <section className="container block" id="apps">
        <h2>Apps &amp; extensions</h2>
        <div className="cats">
          {CATEGORIES.filter(c => !c.href).map(c => (
            <div key={c.name} className="card cat soon"><span className="icon"><Icon name={c.icon} /></span><h3>{c.name}</h3><p>{c.blurb}</p><span className="count">Coming soon</span></div>
          ))}
        </div>
      </section>
    </>
  );
}
