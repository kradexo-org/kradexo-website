import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS, TOPICS, type Topic } from '@/lib/site';
import { TOOL_META } from '@/lib/tools/meta';
import { ARTICLES } from '@/lib/tools/content';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { ToolCard } from '@/components/ToolCard';
import { ToolBody } from '@/components/ToolBody';

type Params = { params: Promise<{ topic: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOOL_META.map(([topic, slug]) => ({ topic, slug }));

const find = (slug: string) => ITEMS.find(i => i.slug === slug)!;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const item = find((await params).slug);
  return pageMeta(item.name, `${item.description}. Free, no sign-up, works in your browser.`, item.href);
}

export default async function Page({ params }: Params) {
  const item = find((await params).slug);
  const topic = TOPICS[item.topic as Topic];
  const article = ARTICLES[item.slug];
  // pehle isi topic ke, phir baaki
  const related = [...ITEMS.filter(i => i.topic === item.topic), ...ITEMS.filter(i => i.topic !== item.topic && i.href.startsWith('/tools/') && i.topic !== 'home')]
    .filter(i => i.slug !== item.slug).slice(0, 4);
  return (
    <div className="tool-page">
      <div className="container tool-top">
        <BackLink href={topic.href} label={topic.name} />
        <Breadcrumbs trail={[{ name: 'Tools', href: '/tools' }, { name: topic.name, href: topic.href }, { name: item.name, href: item.href }]} />
        <h1>{item.name}</h1>
        <p className="lead">{article.lead}</p>
        <ToolBody slug={item.slug} />
      </div>
      <div className="container prose faq">
        <h2>How it works</h2>
        {article.how.map(p => <p key={p}>{p}</p>)}
        <h2>Questions</h2>
        {article.faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        {article.sources && <p>Source: {article.sources.map(([label, url]) => <a key={url} href={url} rel="noopener" target="_blank">{label}</a>)}</p>}
      </div>
      <div className="container related">
        <h2>Other tools</h2>
        <div className="grid">{related.map(i => <ToolCard key={i.slug} item={i} />)}</div>
      </div>
    </div>
  );
}
