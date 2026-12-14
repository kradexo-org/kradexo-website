import { HOME_META } from '@/lib/meta';
import { FEATURED, ITEMS, TOPICS, type Topic } from '@/lib/site';
import { ToolCard } from '@/components/ToolCard';
import { Icon } from '@/components/Icons';
import { LogoMark } from '@/components/Logo';

export const metadata = HOME_META;

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="glow one" aria-hidden="true" /><span className="glow two" aria-hidden="true" />
        <div className="container">
        <span className="hero-logo" aria-hidden="true"><LogoMark size={64} /></span>
        <h1>Free online tools that <em>just work</em></h1>
        <p className="lead">No sign-up and no clutter. What you type stays in your browser.</p>
        <button type="button" className="hero-search" data-search>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          Search free tools
        </button>
      </div></section>
      <section className="container block">
        <h2>Browse by topic</h2>
        <div className="topics">
          {(Object.keys(TOPICS) as Topic[]).map(t => {
            const items = ITEMS.filter(i => i.topic === t);
            return (
              <a key={t} className="card topic" href={TOPICS[t].href}>
                <span className={`icon ${t}`}><Icon name={TOPICS[t].icon} /></span>
                <span><h3>{TOPICS[t].name}</h3><p>{TOPICS[t].blurb}</p><span className="count">{items.length} {items.length === 1 ? 'tool' : 'tools'}</span></span>
              </a>
            );
          })}
        </div>
      </section>
      <section className="container block">
        <div className="group-head"><h2>Featured tools</h2><a href="/tools">All {ITEMS.length} tools →</a></div>
        <div className="grid">{FEATURED.map(s => <ToolCard key={s} item={ITEMS.find(i => i.slug === s)!} />)}</div>
      </section>
      <div className="container note">
        <div><h3>Free to use</h3><p>No account needed. Open a tool and start.</p></div>
        <div><h3>Private</h3><p>Tools work inside your browser. We do not upload what you paste or type.</p></div>
        <div><h3>No sign-up</h3><p>No email, no forms. Each tool does one job well.</p></div>
      </div>
    </>
  );
}
