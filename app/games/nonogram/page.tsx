import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Nonogram } from '@/components/Nonogram';
import { Banner } from '@/components/Banner';
import { Themed } from '@/components/Themed';
import { TIPS } from '@/lib/tips';

const title = 'Nonogram: Free Online Picture Logic Puzzles';
export const metadata: Metadata = {
  ...pageMeta(title, 'Play free nonogram (picross) puzzles in your browser. Use the row and column numbers to reveal a hidden picture. No sign-up.', '/games/nonogram'),
  manifest: '/manifests/games.webmanifest',
  title: { absolute: title },
};

export default function Page() {
  return (
    <div className="game-page">
      <Themed section="games" group="Puzzle" />
      <div className="container game">
        <BackLink href="/games" label="Games" />
        <Breadcrumbs trail={[{ name: 'Games', href: '/games' }, { name: 'Puzzle' }, { name: 'Nonogram', href: '/games/nonogram' }]} />
        <Banner section="games" group="Puzzle" slug="nonogram"><h1>Nonogram</h1><p className="lead">Use the numbers to reveal the hidden picture.</p></Banner>
        <Nonogram />
      </div>
      <div className="container prose faq">
        <h2>How to play</h2>
        <p>The numbers beside each row and above each column tell you how many squares in a row are filled. "3 1" means three filled squares, then at least one gap, then one filled square. Cross out the squares you know are empty. When every row and column matches its numbers, the picture is complete.</p>
        <section className="tips" id="tips"><h2>Tips &amp; tricks</h2><ul>{TIPS.nonogram.map(x => <li key={x}>{x}</li>)}</ul></section>
        <h3>Where should I start?</h3><p>Look for the biggest numbers. A row whose number equals the grid width is filled completely, and a large number always covers some squares in the middle.</p>
        <h3>Is there guessing?</h3><p>No. Every puzzle here has exactly one solution.</p>
        <h3>Does it work on a phone?</h3><p>Yes. Tap to fill, and use the Cross out button to mark empty squares. On a computer you can also right-click.</p>
      </div>
    </div>
  );
}
