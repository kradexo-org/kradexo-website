import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { Directory } from '@/components/Directory';

export const metadata: Metadata = pageMeta('All Tools', 'All free online tools from Kradexo: home project calculators, JSON and developer tools, image and PDF converters, devotional calendars and more. No sign-up.', '/tools');

export default function Page() {
  return (
    <>
      <Directory head={<>
        <BackLink href="/" label="Home" />
        <Breadcrumbs trail={[{ name: 'Tools', href: '/tools' }]} />
        <h1>All tools</h1>
      </>} />
    </>
  );
}
