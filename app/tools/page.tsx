import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Directory } from '@/components/Directory';

export const metadata: Metadata = pageMeta('All Tools', 'All free online tools from Kradexo: home project calculators and developer tools. No sign-up.', '/tools');

export default function Page() {
  return (
    <>
      <section className="top"><div className="container">
        <BackLink href="/" label="Home" />
        <Breadcrumbs trail={[{ name: 'Tools', href: '/tools' }]} />
        <h1>All tools</h1>
        <p className="lead">Search, or pick a topic.</p>
      </div></section>
      <Directory />
    </>
  );
}
