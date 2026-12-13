import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Layout';
import { SITE } from '@/lib/site';
export const metadata: Metadata = { title: 'Contact', description: 'Contact Kradexo for feedback, bug reports, tool ideas or work enquiries.', alternates: { canonical: '/contact' } };
export default function Page() {
  return (<div className="container prose"><Breadcrumbs trail={[{ name: 'Contact', href: '/contact' }]} />
    <h1>Contact</h1>
    <p>Questions, bug reports, tool ideas or work enquiries: we read everything.</p>
    <h2>Email</h2>
    <p><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
    <h2>Feedback on a tool</h2>
    <p>Each tool has its own feedback link inside the app. For the JSON Formatter, use the Feedback button at the top of the page.</p>
    <h2>Response time</h2>
    <p>We usually reply within a few days.</p>
  </div>);
}
