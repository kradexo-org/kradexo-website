import Link from 'next/link';
import { Logo } from './Logo';
import { SITE } from '@/lib/site';

export function Header() {
  return (
    <header className="header"><div className="container bar">
      <Link href="/" aria-label="Kradexo home"><Logo /></Link>
      <nav aria-label="Main">
        <Link href="/tools">Tools</Link>
        <Link href="/games">Games</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
      </nav>
    </div></header>
  );
}

export function Footer() {
  const social = Object.entries(SITE.social).filter(([, v]) => v);
  return (
    <footer className="footer"><div className="container foot">
      <div><Logo /><p className="muted">Simple, private tools that just work.</p></div>
      <div className="cols">
        <div><h4>Explore</h4><Link href="/tools">Tools</Link><Link href="/games">Games</Link></div>
        <div><h4>Company</h4><Link href="/about">About</Link><Link href="/contact">Contact</Link></div>
        <div><h4>Legal</h4><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Use</Link></div>
        {social.length > 0 && (
          <div><h4>Follow</h4>{social.map(([k, v]) => <a key={k} href={v} rel="noopener me" target="_blank" style={{textTransform:'capitalize'}}>{k}</a>)}</div>
        )}
      </div>
    </div><div className="container copy">&copy; 2026 Kradexo</div></footer>
  );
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

export function ItemCard({ item }: { item: import('@/lib/site').Item }) {
  const live = item.status === 'live';
  const inner = (<><span className="tag">{live ? item.tag : 'Coming soon'}</span><h3>{item.name}</h3><p>{item.description}</p><span className="go">{live ? 'Open →' : ''}</span></>);
  return live ? <a className="card" href={item.href}>{inner}</a> : <div className="card soon">{inner}</div>;
}
