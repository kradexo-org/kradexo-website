import { ITEMS, SITE, TOPICS } from '@/lib/site';
import { guidePath, type Guide } from '@/lib/guides';
import { BackLink, Breadcrumbs } from './Layout';
import { Themed } from './Themed';
import { Banner } from './Banner';
import { ToolCard } from './ToolCard';

export function GuidePage({ guide: g }: { guide: Guide }) {
  const topic = TOPICS[g.topic];
  const tools = g.tools.map(s => ITEMS.find(i => i.slug === s)!);
  const org = { '@type': 'Organization', name: 'Kradexo', url: SITE.url };
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.description, datePublished: g.date, inLanguage: g.lang, author: org, publisher: org, mainEntityOfPage: SITE.url + guidePath(g) };
  return (
    <>
      <Themed topic={g.topic} group={g.group} />
      <div className="container prose guide">
        <BackLink href={topic.href} label={`Back to ${topic.name}`} />
        <Breadcrumbs trail={[{ name: topic.name, href: topic.href }, { name: g.group }, { name: g.title, href: guidePath(g) }]} />
        <article lang={g.lang}>
          <Banner topic={g.topic} group={g.group}><h1>{g.title}</h1><p className="lead">Kradexo · <time dateTime={g.date}>{g.date}</time></p></Banner>
          {g.sections.map(s => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.p?.map(p => <p key={p}>{p}</p>)}
              {s.steps && <ol>{s.steps.map(x => <li key={x}>{x}</li>)}</ol>}
              {s.list && <ul>{s.list.map(x => <li key={x}>{x}</li>)}</ul>}
            </section>
          ))}
        </article>
        <h2>Tools for this</h2>
        <div className="grid">{tools.map(i => <ToolCard key={i.slug} item={i} />)}</div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
