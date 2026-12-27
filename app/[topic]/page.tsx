import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { LIVE_TOPICS, TOPICS, type Topic } from '@/lib/site';
import { ENTRIES, TYPE_NAMES, indexableTopic } from '@/lib/entries';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Banner } from '@/components/Banner';
import { Themed } from '@/components/Themed';
import { Shelves } from '@/components/Shelves';

type Params = { params: Promise<{ topic: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LIVE_TOPICS.map(topic => ({ topic: topic as string }));

const HOME_TITLE = 'Home Project Calculators: Materials, Bags and Cost';
const KINDS = ['tool', 'guide', 'game', 'quiz', 'printable', 'reference', 'app'] as const;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = (await params).topic as Topic;
  const meta = t === 'home'
    ? { ...pageMeta(HOME_TITLE, 'Free calculators for concrete, gravel, pavers, mulch, fences, paint, flooring and more, with shopping lists and diagrams.', '/home'), title: { absolute: HOME_TITLE } }
    : pageMeta(TOPICS[t].name, `Free ${TOPICS[t].name.toLowerCase()} from Kradexo. ${TOPICS[t].blurb} No sign-up.`, TOPICS[t].href);
  return { ...meta, manifest: `/manifests/${t}.webmanifest`, ...(indexableTopic(t) ? {} : { robots: { index: false, follow: true } }) };
}

export default async function Page({ params }: Params) {
  const t = (await params).topic as Topic;
  const topic = TOPICS[t];
  // The Image page also shows the image converters that live under /files (their addresses do not change).
  const mine = [...ENTRIES.filter(e => e.topic === t), ...(t === 'image' ? ENTRIES.filter(e => e.topic === 'files' && e.group === 'Image').map(e => ({ ...e, group: 'Convert & resize' })) : [])];
  const kinds = KINDS.filter(k => mine.some(e => e.type === k));
  return (
    <>
      <Themed topic={t} />
      <section className="top"><div className="container">
        <BackLink href="/" label="Home" />
        <Breadcrumbs trail={[{ name: topic.name, href: topic.href }]} />
        <Banner topic={t} scene3d><h1>{t === 'home' ? 'Home project calculators' : topic.name}</h1><p className="lead">{t === 'home' ? 'Measure once, buy the right amount: a shopping list, a diagram and a cost estimate from your own prices.' : topic.blurb}</p>
          <ul className="badges"><li className="act"><button type="button" data-install>Install app</button></li></ul>
        </Banner>
        {kinds.length > 1 && <nav className="chips kind-tabs" aria-label="Sections">{kinds.map(k => <a key={k} className="chip" href={`#${k}s`}>{TYPE_NAMES[k]}</a>)}</nav>}
      </div></section>
      <div className="container">
        {kinds.map(k => (
          <section key={k} id={`${k}s`} className="kind">
            <h2 className="kind-title">{TYPE_NAMES[k]}</h2>
            <Shelves topic={t} entries={mine.filter(e => e.type === k)} prefix={k === 'tool' ? '' : `${k}-`} />
          </section>
        ))}
      </div>
      {t === 'home' && (
        <div className="container prose faq">
          <h2>How these calculators work</h2>
          <p>You enter measurements in feet and inches (meters work too). The page works out the area or volume, adds a waste allowance you can change, and rounds up to whole bags, boards or boxes, because that is how stores sell them.</p>
          <h3>Are they free?</h3><p>Yes. There is no account and nothing to install.</p>
          <h3>Are the prices real?</h3><p>The filled-in prices are only examples. Type the prices from your local store.</p>
          <h3>Do you keep my measurements?</h3><p>No. The calculation runs in your browser.</p>
        </div>
      )}
    </>
  );
}
