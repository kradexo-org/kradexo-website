import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { BackLink, Breadcrumbs } from '@/components/Layout';
import { SITE } from '@/lib/site';
export const metadata: Metadata = pageMeta('Privacy Policy', 'How Kradexo handles your data, cookies and advertising. The tools run in your browser and your input is not uploaded.', '/privacy');
export default function Page() {
  return (<div className="container prose"><BackLink href="/" label="Home" />
<Breadcrumbs trail={[{ name: 'Privacy Policy', href: '/privacy' }]} />
    <h1>Privacy Policy</h1>
    <p className="muted">Last updated: 13 December 2026</p>
    <p>This policy covers kradexo.com and the tools hosted on its subdomains, such as calc.kradexo.com (&quot;the Sites&quot;). We keep it short and plain.</p>
    <h2>Your content stays on your device</h2>
    <p>Our tools, including the JSON Formatter, process what you paste or open inside your browser. We do not upload that content to our servers and we cannot read it. Some tools may keep your last input and settings in your browser&apos;s local storage on your device so they are there next time; you can clear this by clearing site data in your browser.</p>
    <h2>Information we collect</h2>
    <p><strong>Hosting logs.</strong> Our host, Cloudflare, processes requests (such as IP address and browser type) to deliver the Sites and keep them secure.</p>
    <p><strong>Analytics.</strong> We may use privacy-focused, cookie-free analytics to count visits and see which pages are used. We do not use it to identify individuals.</p>
    <p><strong>Feedback and email.</strong> If you send feedback through a form or email us, we receive what you write and, if you provide it, your email address. We use it only to respond and improve the tools.</p>
    <h2>Advertising and cookies</h2>
    <p>We do not show ads at the moment. If we start, we may use Google AdSense. Google and its partners may then use cookies to show and measure ads, including personalised ads where allowed by law. You can manage this at <a href="https://adssettings.google.com">Google Ad Settings</a>. Where required, we will ask for your consent first and update this policy before ads appear.</p>
    <h2>Third parties</h2>
    <p>We use Cloudflare for hosting and Google services for feedback forms. They have their own privacy policies. We do not sell your personal information.</p>
    <h2>Children</h2>
    <p>The Sites are not directed at children under 13 and we do not knowingly collect their personal information.</p>
    <h2>Your choices</h2>
    <p>You can ask what feedback or email we hold about you, or ask us to delete it, by emailing <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
    <h2>Changes</h2>
    <p>If we change this policy we will update the date above.</p>
  </div>);
}
