import type { Metadata } from 'next';
import { ITEMS } from '@/lib/site';
import { ItemCard, Breadcrumbs } from '@/components/Layout';

export const metadata: Metadata = { title: 'Tools', description: 'Free online tools from Kradexo: fast, private and no sign-up.', alternates: { canonical: '/tools' } };

export default function Page() {
  const items = ITEMS.filter(i => i.category === 'tools');
  return (
    <div className="container section">
      <Breadcrumbs trail={[{ name: 'Tools', href: '/tools' }]} />
      <h1>Tools</h1>
      <p className="lead">Free online tools from Kradexo: fast, private and no sign-up.</p>
      {items.length ? <div className="grid">{items.map(i => <ItemCard key={i.slug} item={i} />)}</div>
        : <div className="card soon"><span className="tag">Coming soon</span><h3>First tools are being built</h3><p>Check back soon.</p></div>}
    </div>
  );
}
