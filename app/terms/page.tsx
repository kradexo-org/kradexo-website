import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { SITE } from '@/lib/site';
export const metadata: Metadata = pageMeta('Terms of Use', 'Terms of use for kradexo.com and the free Kradexo tools, including what the results are for and what we do not promise.', '/terms');
export default function Page() {
  return (<div className="container prose"><BackLink href="/" label="Home" />
<Breadcrumbs trail={[{ name: 'Terms of Use', href: '/terms' }]} />
    <h1>Terms of Use</h1>
    <p className="muted">Last updated: 13 December 2026</p>
    <p>By using kradexo.com and our tools (&quot;the Sites&quot;), you agree to these terms.</p>
    <h2>Use of the tools</h2>
    <p>You may use the tools for personal or commercial work, for free. Please do not misuse them: no attacks, scraping at a harmful rate, or attempts to break or overload the Sites.</p>
    <h2>No warranty</h2>
    <p>The tools are provided &quot;as is&quot;, without warranties of any kind. We work to make them accurate, but you are responsible for checking results (for example formatted or converted data) before relying on them.</p>
    <h2>Limit of liability</h2>
    <p>To the extent allowed by law, Kradexo is not liable for any loss or damage arising from use of the Sites or tools, including data loss.</p>
    <h2>Your content</h2>
    <p>You keep all rights to the content you work with. It is processed in your browser and is not uploaded to us.</p>
    <h2>Changes and availability</h2>
    <p>We may change, pause or remove tools, and update these terms. Continued use means you accept the updated terms.</p>
    <h2>Contact</h2>
    <p>Questions: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
  </div>);
}
