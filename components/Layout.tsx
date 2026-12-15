import { LogoMark } from './Logo';
export { Header } from './Header';
import { LIVE_TOPICS, SITE, TOPICS } from '@/lib/site';

// Tool pages (calculator repo, src/build.mjs) mein yahi header/footer markup hai: badlo to dono jagah.
const topics = LIVE_TOPICS.slice(0, 6).map(t => ({ name: TOPICS[t].name, href: TOPICS[t].href }));

export function Footer() {
  const social = Object.entries(SITE.social).filter(([, v]) => v);
  return (
    <footer className="site-footer"><div className="site-foot">
      <div><a className="site-logo" href="/"><LogoMark size={30} /><span>Kradexo</span></a><p>Free, private tools that run in your browser.</p></div>
      <div className="site-cols">
        <div><h4>Tools</h4>{topics.map(t => <a key={t.name} href={t.href}>{t.name}</a>)}<a href="/tools">All tools</a></div>
        <div><h4>More</h4><a href="/games">Games</a><a href="/guides">Guides</a><button type="button" className="linklike" data-install>Install app</button></div>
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

export function Breadcrumbs({ trail }: { trail: { name: string; href?: string }[] }) {
  const all = [{ name: 'Home', href: '/' }, ...trail];
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: all.filter(c => c.href).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE.url + c.href })),
  };
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        {all.map((c, i) => i < all.length - 1
          ? <span key={c.name}>{c.href ? <a href={c.href}>{c.name}</a> : <span>{c.name}</span>} / </span>
          : <span key={c.name} aria-current="page">{c.name}</span>)}
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}

