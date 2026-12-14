import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { GAMES } from '@/lib/site';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Icon } from '@/components/Icons';
import { groupColours } from '@/lib/themes';
import { Banner } from '@/components/Banner';
import { GroupTitle } from '@/components/GroupTitle';
import { Themed } from '@/components/Themed';

// Jab tak koi game nahi hai, page Google mein index nahi hoga.
export const metadata: Metadata = {
  ...pageMeta('Games', 'Free browser puzzle games from Kradexo, including Bagh Chal (Tiger and Goat) and Nonogram. No downloads, no sign-up.', '/games'),
  ...(GAMES.length ? {} : { robots: { index: false, follow: true } }),
};

export default function Page() {
  const groups = [...new Set(GAMES.map(g => g.group))];
  return (
    <>
      <Themed section="games" />
      <section className="top"><div className="container">
        <BackLink href="/" label="Home" />
        <Breadcrumbs trail={[{ name: 'Games', href: '/games' }]} />
        <Banner section="games"><h1>Games</h1><p className="lead">Free games that run in your browser. More are on the way.</p></Banner>
      </div></section>
      <div className="container">
        {groups.map(group => (
          <section key={group} id={group.toLowerCase()} className="group" style={groupColours('games', undefined, group)}>
            <GroupTitle section="games" group={group} />
            <div className="grid">
              {GAMES.filter(g => g.group === group).map(g => (
                <a key={g.href} className="card tool-card" href={g.href} style={groupColours('games', undefined, g.group)}>
                  <span className="icon tinted"><Icon name={g.icon} /></span>
                  <span><h3>{g.name}</h3><p>{g.description}</p></span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
