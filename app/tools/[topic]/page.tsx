import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS, LIVE_TOPICS, TOPICS, groupsOf, indexableTopic, type Topic } from '@/lib/site';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { ToolCard } from '@/components/ToolCard';
import { groupColours } from '@/lib/themes';
import { Banner } from '@/components/Banner';
import { GroupTitle } from '@/components/GroupTitle';
import { Themed } from '@/components/Themed';
import { TopicGuides } from '@/components/TopicGuides';
import { groupId } from '@/components/ToolPage';

// /tools/home ka apna page hai.
export const dynamicParams = false;
export const generateStaticParams = () => LIVE_TOPICS.filter(t => t !== 'home').map(topic => ({ topic }));

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const t = (await params).topic as Topic;
  return {
    ...pageMeta(TOPICS[t].name, `Free ${TOPICS[t].name.toLowerCase()} from Kradexo. ${TOPICS[t].blurb} No sign-up.`, TOPICS[t].href),
    ...(indexableTopic(t) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function Page({ params }: { params: Promise<{ topic: string }> }) {
  const t = (await params).topic as Topic;
  const topic = TOPICS[t];
  return (
    <>
      <Themed topic={t} />
      <section className="top"><div className="container">
        <BackLink href="/tools" label="All tools" />
        <Breadcrumbs trail={[{ name: 'Tools', href: '/tools' }, { name: topic.name, href: topic.href }]} />
        <Banner topic={t}><h1>{topic.name}</h1><p className="lead">{topic.blurb}</p></Banner>
      </div></section>
      <div className="container">
        {groupsOf(t).map(g => (
          <section key={g} id={groupId(g)} className="group" style={groupColours('tools', t, g)}>
            <GroupTitle topic={t} group={g} />
            <div className="grid">{ITEMS.filter(i => i.topic === t && i.group === g).map(i => <ToolCard key={i.slug} item={i} />)}</div>
          </section>
        ))}
      </div>
      <TopicGuides topic={t} />
    </>
  );
}
