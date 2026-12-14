import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS } from '@/lib/site';
import { BackLink, Breadcrumbs } from '@/components/Layout';

const hasGames = ITEMS.some(i => i.category === 'games');
// Jab tak koi game nahi hai, page Google mein index nahi hoga.
export const metadata: Metadata = { ...pageMeta('Games', 'Free browser games from Kradexo. No downloads, no sign-up.', '/games'), ...(hasGames ? {} : { robots: { index: false, follow: true } }) };

export default function Page() {
  return (
    <div className="container prose">
      <BackLink href="/" label="Home" />
      <Breadcrumbs trail={[{ name: 'Games', href: '/games' }]} />
      <h1>Games</h1>
      <p>Free browser games are coming soon.</p>
    </div>
  );
}
