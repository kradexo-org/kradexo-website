'use client';
import { usePathname } from 'next/navigation';
import { LogoMark } from './Logo';
import { Icon } from './Icons';
import { GAMES, ITEMS, LIVE_TOPICS, TOPICS } from '@/lib/site';
import { GUIDES } from '@/lib/guides';
import { TOOL_META } from '@/lib/tools/meta';

export function Header() {
  const path = usePathname();
  // Chhote tool page par sirf us tool ka naam, menu nahi.
  const tool = ITEMS.find(i => i.href === path && TOOL_META.some(([, slug]) => slug === i.slug));
  return (
    <header className={tool ? 'site-header focus' : 'site-header'}><div className="site-bar">
      <a className={tool ? 'site-logo brand' : 'site-logo'} href="/" aria-label="Kradexo home"><LogoMark size={30} /><span>Kradexo</span></a>
      {tool && <span className="tool-name"><span aria-hidden="true">/</span> {tool.name}</span>}
      {!tool && <><details className="tools-menu nav-menu">
        <summary>Tools</summary>
        <div className="site-menu mega">
          {LIVE_TOPICS.map(t => <a key={t} className="mega-link" href={TOPICS[t].href}><Icon name={TOPICS[t].icon} />{TOPICS[t].name}</a>)}
          <a className="mega-every" href="/tools">All tools →</a>
        </div>
      </details>
      <details className="nav-menu">
        <summary>Games</summary>
        <div className="site-menu">
          {GAMES.map(g => <a key={g.href} href={g.href}><Icon name={g.icon} />{g.name}</a>)}
          <a className="menu-every" href="/games">All games →</a>
        </div>
      </details>
      <details className="nav-menu">
        <summary>Blogs</summary>
        <div className="site-menu">
          {LIVE_TOPICS.filter(t => GUIDES.some(g => g.topic === t)).map(t => <a key={t} href={`/blogs#${t}`}><Icon name={TOPICS[t].icon} />{TOPICS[t].name}</a>)}
          <a className="menu-every" href="/blogs">All blogs →</a>
        </div>
      </details>
      <a className="navlink wide" href="/about">About</a></>}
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
