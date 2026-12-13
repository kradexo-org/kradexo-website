import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS } from '@/lib/site';
import { ItemCard, Breadcrumbs } from '@/components/Layout';

const hasGames = ITEMS.some(i => i.category === 'games');
// Jab tak koi game nahi hai, page Google mein index nahi hoga.
export const metadata: Metadata = { ...pageMeta('Games', 'Free browser games from Kradexo. No downloads, no sign-up.', '/games'), ...(hasGames ? {} : { robots: { index: false, follow: true } }) };

export default function Page() {
  const items = ITEMS.filter(i => i.category === 'games');
  return (
    <div className="container section">
      <Breadcrumbs trail={[{ name: 'Games', href: '/games' }]} />
      <h1>Games</h1>
      <p className="lead">Free browser games from Kradexo. No downloads, no sign-up.</p>
      {items.length ? <div className="grid">{items.map(i => <ItemCard key={i.slug} item={i} />)}</div>
        : <div className="card soon"><span className="tag">Coming soon</span><h3>First games are being built</h3><p>Check back soon.</p></div>}
    </div>
  );
}
