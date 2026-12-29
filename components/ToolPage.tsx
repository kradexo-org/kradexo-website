import { ITEMS, SITE, TOPICS, type Item, type Topic } from '@/lib/site';
import { ARTICLES } from '@/lib/tools/content';
import { TIPS } from '@/lib/tips';
import { Breadcrumbs } from './Layout';
import { ToolHeader } from './ToolHeader';
import { Icon } from './Icons';
import { ToolBody } from './ToolBody';
import { PanelInit } from './PanelInit';
import { Themed } from './Themed';
import { TopicGuides } from './TopicGuides';

export const groupId = (group: string) => group.toLowerCase().replace(/[^a-z0-9]+/g, '-');
// Side mein doosre topic ke ye tool
// Workspace tools that need the whole width: the tool list moves below them
const WIDE = new Set(['svg-viewer', 'svg-to-png', 'svg-to-data-uri', 'svg-to-react', 'svg-to-react-native']);
const OTHERS = ['json-formatter', 'percentage-calculator', 'password-generator', 'sip-calculator', 'jpg-to-png-converter', 'spin-wheel'];

function List({ title, items, current }: { title: string; items: Item[]; current: string }) {
  return (
    <div className="more-group"><p>{title}</p><ul>
      {items.map(i => <li key={i.slug}><a href={i.href} aria-current={i.slug === current ? 'page' : undefined}><Icon name={i.icon} /><span>{i.name}</span></a></li>)}
    </ul></div>
  );
}

export function ToolPage({ item }: { item: Item }) {
  const topic = TOPICS[item.topic as Topic];
  const article = ARTICLES[item.slug];
  const same = ITEMS.filter(i => i.topic === item.topic);
  const others = OTHERS.filter(s => s !== item.slug).map(s => ITEMS.find(i => i.slug === s)!).filter(i => i.topic !== item.topic).slice(0, 5);
  // Google ke liye: tool ka WebApplication aur sawal-jawab ka FAQPage structured data
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: item.name, description: item.description, url: SITE.url + item.href, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, publisher: { '@type': 'Organization', name: 'Kradexo', url: SITE.url } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: article.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return (
    <div className={`tool-page container${WIDE.has(item.slug) ? ' wide' : ''}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Themed topic={item.topic} group={item.group} slug={item.slug} />
      <ToolHeader icon={item.icon} name={item.name} tagline={article.lead} expand={false} />
      <Breadcrumbs trail={[{ name: topic.name, href: topic.href }, { name: item.group }, { name: item.name, href: item.href }]} />
      <div className="shell">
        <div className="tool tool-panel">
          <div className="tool-bar" role="toolbar" aria-label={item.name} />
          <ToolBody slug={item.slug} />
          <PanelInit />
        </div>
        <nav className="more" aria-label={`More ${topic.name}`}>
          <h2>{`More ${topic.name.toLowerCase().replace(/ tools$/, '')} tools`}</h2>
          <List title={topic.name} items={same} current={item.slug} />
          <List title="Also useful" items={others} current={item.slug} />
          <a className="more-all" href="/tools">All tools →</a>
        </nav>
        <article className="faq">
          <h2>How it works</h2>
          {article.how.map(p => <p key={p}>{p}</p>)}
          {TIPS[item.slug] && <section className="tips" id="tips"><h2>Tips &amp; tricks</h2><ul>{TIPS[item.slug].map(x => <li key={x}>{x}</li>)}</ul></section>}
          <h2>Questions</h2>
          {article.faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
          {article.sources && <><h2>Sources</h2><ul>{article.sources.map(([label, url]) => <li key={url}><a href={url} rel="noopener" target="_blank">{label}</a></li>)}</ul></>}
        </article>
      </div>
      <TopicGuides topic={item.topic} />
    </div>
  );
}
