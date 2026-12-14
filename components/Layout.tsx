import Link from 'next/link';
import { LogoMark } from './Logo';
import { ITEMS, SITE, TOPICS, type Topic } from '@/lib/site';

// Tool pages (calculator repo, src/build.mjs) mein yahi header/footer markup hai: badlo to dono jagah.
const topics = Object.values(TOPICS).map(t => ({ name: t.name, href: t.href }));

export function Header() {
  return (
    <header className="site-header"><div className="site-bar">
      <a className="site-logo" href="/" aria-label="Kradexo home"><LogoMark size={30} /><span>Kradexo</span></a>
      <details className="tools-menu">
        <summary>Tools</summary>
        <div className="site-menu mega">
          {(Object.keys(TOPICS) as Topic[]).map(t => {
            const topic = TOPICS[t];
            return (
              <details key={t} className="mega-topic" open>
                <summary>{topic.name}</summary>
                {(topic.groups.length ? topic.groups : ['']).map(g => (
                  <div key={g} className="mega-group">
                    {g && <p>{g}</p>}
                    {ITEMS.filter(i => i.topic === t && i.group === g).map(i => <a key={i.slug} href={i.href}>{i.name}{i.href.startsWith('http') ? ' ↗' : ''}</a>)}
                  </div>
                ))}
                <a className="mega-all" href={topic.href}>All {topic.name.toLowerCase()} →</a>
              </details>
            );
          })}
          <a className="mega-every" href="/tools">All tools →</a>
        </div>
      </details>
      <a className="navlink" href="/games">Games</a>
      <a className="navlink wide" href="/about">About</a>
      <button type="button" className="site-search" data-search aria-label="Search tools">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <span>Search tools</span><kbd>Ctrl K</kbd>
      </button>
      <details className="theme">
        <summary aria-label="Theme">
          <svg className="sun" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
          <svg className="moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11z" /></svg>
        </summary>
        <div className="site-menu">{['light', 'dark', 'system'].map(t => <button key={t} type="button" data-theme-set={t} aria-pressed="false">{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
      </details>
    </div></header>
  );
}

export function Footer() {
  const social = Object.entries(SITE.social).filter(([, v]) => v);
  return (
    <footer className="site-footer"><div className="site-foot">
      <div><a className="site-logo" href="/"><LogoMark size={30} /><span>Kradexo</span></a><p>Free, private tools that run in your browser.</p></div>
      <div className="site-cols">
        <div><h4>Tools</h4>{topics.map(t => <a key={t.name} href={t.href}>{t.name}</a>)}<a href="/tools">All tools</a></div>
        <div><h4>More</h4><a href="/games">Games</a></div>
        <div><h4>Company</h4><a href="/about">About</a><a href="/contact">Contact</a></div>
        <div><h4>Legal</h4><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a></div>
        {social.length > 0 && (
          <div><h4>Follow</h4>{social.map(([k, v]) => <a key={k} href={v} rel="noopener me" target="_blank" style={{textTransform:'capitalize'}}>{k}</a>)}</div>
        )}
      </div>
    </div><div className="site-copy">&copy; 2026 Kradexo</div></footer>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return <a className="back" href={href}><span aria-hidden="true">←</span> {label}</a>;
}

export function Breadcrumbs({ trail }: { trail: { name: string; href: string }[] }) {
  const all = [{ name: 'Home', href: '/' }, ...trail];
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE.url + (c.href === '/' ? '/' : c.href) })),
  };
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        {all.map((c, i) => i < all.length - 1
          ? <span key={c.href}><Link href={c.href}>{c.name}</Link> / </span>
          : <span key={c.href} aria-current="page">{c.name}</span>)}
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}

