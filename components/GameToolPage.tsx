import { GAMES, SITE } from '@/lib/site';
import { ARTICLES } from '@/lib/tools/content';
import { TIPS } from '@/lib/tips';
import { Breadcrumbs } from './Layout';
import { Themed } from './Themed';
import { ToolHeader } from './ToolHeader';

// A game or play-tool page with the same text blocks as a tool page: how it works, tips, questions, structured data.
export function GameToolPage({ slug, children }: { slug: string; children: React.ReactNode }) {
  const g = GAMES.find(x => x.slug === slug)!;
  const article = ARTICLES[slug];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: g.name, description: g.description, url: SITE.url + g.href, applicationCategory: 'GameApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, publisher: { '@type': 'Organization', name: 'Kradexo', url: SITE.url } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: article.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return (
    <div className="tool-page game-page container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Themed section="games" group={g.group} />
      <ToolHeader icon={g.icon} name={g.name} tagline={article.lead} back="/games" backLabel="All games" />
      <Breadcrumbs trail={[{ name: 'Games', href: '/games' }, { name: g.group }, { name: g.name, href: g.href }]} />
      <div className="game-body">{children}</div>
      <article className="faq" style={{ maxWidth: 760, margin: '24px auto 0' }}>
        <h2>How it works</h2>
        {article.how.map(p => <p key={p}>{p}</p>)}
        {TIPS[slug] && <section className="tips" id="tips"><h2>Tips &amp; tricks</h2><ul>{TIPS[slug].map(x => <li key={x}>{x}</li>)}</ul></section>}
        <h2>Questions</h2>
        {article.faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
      </article>
    </div>
  );
}
