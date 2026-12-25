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
const OTHERS = ['json-formatter', 'percentage-calculator', 'password-generator', 'sip-calculator', 'jpg-to-png-converter', 'spin-wheel'];
// Milte-julte kaam wale tools: har group ke tools ek doosre ko "Also useful" mein dikhate hain.
const RELATED = [
  ['percentage-calculator', 'profit-margin-calculator', 'sip-calculator', 'cgpa-to-percentage-calculator', 'wedding-budget-calculator'],
  ['number-to-words-indian', 'profit-margin-calculator', 'sip-calculator', 'percentage-calculator'],
  ['fuel-cost-calculator', 'time-zone-converter', 'water-intake-calculator', 'wedding-budget-calculator'],
  ['unix-timestamp-converter', 'time-zone-converter', 'regex-tester', 'json-formatter'],
  ['password-generator', 'aes-encryption-decryption', 'qr-code-generator', 'json-formatter'],
  ['qr-code-generator', 'qr-code-scanner', 'image-to-base64', 'color-picker'],
  ['color-picker', 'gradient-generator', 'color-contrast-checker', 'image-to-base64'],
  ['markdown-previewer', 'regex-tester', 'remove-line-breaks', 'meta-tag-length-checker', 'json-formatter'],
  ['remove-line-breaks', 'krutidev-to-unicode-converter', 'meta-tag-length-checker', 'youtube-title-length-checker'],
  ['meta-tag-length-checker', 'youtube-title-length-checker', 'markdown-previewer'],
  ['jpg-to-png-converter', 'png-to-jpg-converter', 'image-to-base64', 'pdf-to-image'],
  ['merge-pdf', 'split-pdf', 'pdf-to-word', 'word-to-pdf', 'pdf-to-image'],
  ['jaap-counter', 'aaj-ka-panchang', 'ekadashi-dates', 'naam-rashi'],
  ['rashi-calculator', 'naam-rashi', 'hindu-calendar', 'aaj-ka-panchang'],
  ['aaj-ka-panchang', 'rahu-kaal-today', 'choghadiya-today', 'hindu-calendar'],
  ['ekadashi-dates', 'purnima-amavasya-dates', 'pradosh-sankashti-dates', 'hindu-calendar'],
  ['bigha-to-acre-converter', 'npk-fertilizer-calculator', 'water-intake-calculator'],
  ['recipe-scaler', 'multiplication-table', 'spin-wheel', 'water-intake-calculator'],
  ['spin-wheel', 'multiplication-table', 'wedding-budget-calculator'],
];
const relatedTo = (slug: string) => RELATED.filter(g => g.includes(slug)).flatMap(g => g.filter(s => s !== slug));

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
  const picks = Array.from(new Set([...relatedTo(item.slug), ...OTHERS])).filter(s => s !== item.slug);
  const others = picks.map(s => ITEMS.find(i => i.slug === s)).filter((i): i is Item => !!i && i.topic !== item.topic).slice(0, 5);
  // Google ke liye: tool ka WebApplication aur sawal-jawab ka FAQPage structured data
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: item.name, description: item.description, url: SITE.url + item.href, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, publisher: { '@type': 'Organization', name: 'Kradexo', url: SITE.url } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: article.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return (
    <div className="tool-page container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Themed topic={item.topic} group={item.group} slug={item.slug} />
      <ToolHeader icon={item.icon} name={item.name} tagline={article.lead} />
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
