import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ENTRIES } from '@/lib/entries';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Themed } from '@/components/Themed';
import { Banner } from '@/components/Banner';
import { Shelves, slugId } from '@/components/Shelves';
import { JumpSelect } from '@/components/JumpSelect';
import { GAME_SHELVES } from '@/lib/site';
import { HUB_DESC, TOPIC_INTRO } from '@/lib/seo';

export const metadata: Metadata = {
  ...pageMeta('Games', HUB_DESC.games, '/games'),
  manifest: '/manifests/games.webmanifest',
};

export default function Page() {
  const games = ENTRIES.filter(e => e.type === 'game');
  const shelves = GAME_SHELVES.filter(g => games.some(e => e.group === g));
  return (
    <>
      <Themed section="games" />
      <section className="top"><div className="container">
        <BackLink href="/" label="Home" />
        <Breadcrumbs trail={[{ name: 'Games', href: '/games' }]} />
        <Banner section="games" scene3d><h1>Games</h1><p className="lead">Free games that run in your browser. More are on the way.</p>
          <ul className="badges"><li className="act"><button type="button" data-install>Install app</button></li></ul>
        </Banner>
        <JumpSelect label="Game type" all="All games" options={shelves.map(g => ({ name: g, href: slugId(g) }))} />
      </div></section>
      <div className="container">
        <Shelves section="games" entries={games} />
      </div>
      <div className="container prose faq"><h2>{TOPIC_INTRO.games.h}</h2>{TOPIC_INTRO.games.p.map(x => <p key={x}>{x}</p>)}</div>
    </>
  );
}
