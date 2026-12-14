import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS, indexableTopic } from '@/lib/site';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { ToolCard } from '@/components/ToolCard';

export const metadata: Metadata = {
  ...pageMeta('Developer Tools', 'Free developer tools from Kradexo: format, validate, compare and convert JSON in your browser. Nothing is uploaded.', '/tools/developer'),
  ...(indexableTopic('developer') ? {} : { robots: { index: false, follow: true } }),
};

export default function Page() {
  return (
    <>
      <section className="top"><div className="container">
        <BackLink href="/tools" label="All tools" />
        <Breadcrumbs trail={[{ name: 'Tools', href: '/tools' }, { name: 'Developer tools', href: '/tools/developer' }]} />
        <h1>Developer tools</h1>
        <p className="lead">Format, check and convert data. Everything runs in your browser.</p>
      </div></section>
      <div className="container">
        <section className="group">
          <div className="grid">{ITEMS.filter(i => i.topic === 'developer').map(i => <ToolCard key={i.slug} item={i} />)}</div>
        </section>
      </div>
      <div className="container prose faq">
        <h2>About these tools</h2>
        <h3>Is my data uploaded?</h3><p>No. The work happens inside your browser.</p>
        <h3>Do I need an account?</h3><p>No. Open the tool and paste your data.</p>
      </div>
    </>
  );
}
