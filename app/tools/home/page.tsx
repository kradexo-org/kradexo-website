import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS, groupsOf } from '@/lib/site';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { ToolCard } from '@/components/ToolCard';
import { groupColours } from '@/lib/themes';
import { Banner } from '@/components/Banner';
import { GroupTitle } from '@/components/GroupTitle';
import { Themed } from '@/components/Themed';
import { TopicGuides } from '@/components/TopicGuides';

const title = 'Home Project Calculators: Materials, Bags and Cost';
export const metadata: Metadata = {
  ...pageMeta(title, 'Free calculators for concrete, gravel, pavers, mulch, fences, paint, flooring and more, with shopping lists and diagrams.', '/tools/home'),
  title: { absolute: title },
};

export default function Page() {
  const groups = groupsOf('home');
  return (
    <>
      <Themed topic="home" />
      <section className="top"><div className="container">
        <BackLink href="/tools" label="All tools" />
        <Breadcrumbs trail={[{ name: 'Tools', href: '/tools' }, { name: 'Home projects', href: '/tools/home' }]} />
        <Banner topic="home"><h1>Home project calculators</h1><p className="lead">Measure once, buy the right amount: a shopping list, a diagram and a cost estimate from your own prices.</p></Banner>
        <div className="chips">{groups.map(g => <a key={g} className="chip" href={`#${g.toLowerCase()}`}>{g}</a>)}</div>
      </div></section>
      <div className="container">
        {groups.map(g => (
          <section key={g} id={g.toLowerCase()} className="group" style={groupColours('tools', 'home', g)}>
            <GroupTitle topic="home" group={g} />
            <div className="grid">{ITEMS.filter(i => i.topic === 'home' && i.group === g).map(i => <ToolCard key={i.slug} item={i} />)}</div>
          </section>
        ))}
      </div>
      <TopicGuides topic="home" />
      <div className="container prose faq">
        <h2>How these calculators work</h2>
        <p>You enter measurements in feet and inches (meters work too). The page works out the area or volume, adds a waste allowance you can change, and rounds up to whole bags, boards or boxes, because that is how stores sell them.</p>
        <h3>Are they free?</h3><p>Yes. There is no account and nothing to install.</p>
        <h3>Are the prices real?</h3><p>The filled-in prices are only examples. Type the prices from your local store.</p>
        <h3>Do you keep my measurements?</h3><p>No. The calculation runs in your browser.</p>
      </div>
    </>
  );
}
