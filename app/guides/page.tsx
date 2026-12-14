import { pageMeta } from '@/lib/meta';
import { GUIDES, guidePath } from '@/lib/guides';
import { TOPICS } from '@/lib/site';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Themed } from '@/components/Themed';
import { Icon } from '@/components/Icons';

export const metadata = pageMeta('Guides', 'Short, practical guides from Kradexo that go with our free tools: home projects, kitchen and devotional.', '/guides');

export default function Page() {
  return (
    <>
      <Themed />
      <div className="container prose">
        <BackLink href="/" label="Home" />
        <Breadcrumbs trail={[{ name: 'Guides', href: '/guides' }]} />
        <h1>Guides</h1>
        <div className="grid">{GUIDES.map(g => (
          <a key={g.slug} className="card" href={guidePath(g)} lang={g.lang}>
            <span className="icon"><Icon name={TOPICS[g.topic].icon} /></span>
            <span><span className="label">{TOPICS[g.topic].name}</span><h3>{g.title}</h3><p>{g.description}</p></span>
          </a>
        ))}</div>
      </div>
    </>
  );
}
