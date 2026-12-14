import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { GUIDES, guidePath } from '@/lib/guides';
import { ITEMS, SITE, TOPICS } from '@/lib/site';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Banner } from '@/components/Banner';
import { Themed } from '@/components/Themed';
import { ToolCard } from '@/components/ToolCard';

type Params = { params: Promise<{ topic: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map(g => ({ topic: g.topic as string, slug: g.slug }));
const find = (slug: string) => GUIDES.find(g => g.slug === slug)!;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const g = find((await params).slug);
  return pageMeta(g.title, g.description, guidePath(g));
}

export default async function Page({ params }: Params) {
  const g = find((await params).slug);
  const topic = TOPICS[g.topic];
  const tools = g.tools.map(s => ITEMS.find(i => i.slug === s)!);
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.description, datePublished: g.date, inLanguage: g.lang, author: { '@type': 'Organization', name: 'Kradexo', url: SITE.url }, publisher: { '@type': 'Organization', name: 'Kradexo', url: SITE.url }, mainEntityOfPage: SITE.url + guidePath(g) };
  return (
    <>
      <Themed topic={g.topic} group={g.group} />
      <div className="container prose guide">
        <BackLink href={topic.href} label={`Back to ${topic.name}`} />
        <Breadcrumbs trail={[{ name: 'Guides', href: '/guides' }, { name: g.title, href: guidePath(g) }]} />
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
