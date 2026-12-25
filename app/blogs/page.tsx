import type { CSSProperties } from 'react';
import { pageMeta } from '@/lib/meta';
import { ENTRIES, topicOf } from '@/lib/entries';
import { LIVE_TOPICS } from '@/lib/site';
import { groupColours } from '@/lib/themes';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Themed } from '@/components/Themed';
import { JumpSelect } from '@/components/JumpSelect';
import { EntryCard } from '@/components/EntryCard';

export const metadata = pageMeta('Blogs', 'Short, practical blogs from Kradexo that go with our free tools: how much concrete a slab needs, sooji halwa for four, and the meaning of the Om Jai Jagdish aarti.', '/blogs');

export default function Page() {
  const guides = ENTRIES.filter(e => e.type === 'guide');
  const topics = LIVE_TOPICS.filter(t => guides.some(g => g.topic === t));
  return (
    <>
      <Themed />
      <section className="top"><div className="container">
        <BackLink href="/" label="Home" />
        <Breadcrumbs trail={[{ name: 'Blogs', href: '/blogs' }]} />
        <h1>Blogs</h1>
        <p className="lead">Short, practical reading that goes with our tools.</p>
        <JumpSelect label="Topic" all="All topics" options={topics.map(t => ({ name: topicOf(t).name, href: t }))} />
      </div></section>
      <div className="container blog-list">
        {topics.map(t => (
          <section key={t} id={t} className="group">
            <div className="group-head" style={groupColours('tools', t) as CSSProperties}><h2>{topicOf(t).name}</h2><a href={topicOf(t).href}>See topic →</a></div>
            <div className="grid">{guides.filter(g => g.topic === t).map(g => <EntryCard key={g.href} entry={g} />)}</div>
          </section>
        ))}
      </div>
    </>
  );
}
