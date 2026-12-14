import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { BackLink, Breadcrumbs } from '@/components/Layout';
export const metadata: Metadata = pageMeta('About', 'Kradexo is a small independent brand building practical, private tools for developers and everyone else.', '/about');
export default function Page() {
  return (<div className="container prose"><BackLink href="/" label="Home" />
<Breadcrumbs trail={[{ name: 'About', href: '/about' }]} />
    <h1>About Kradexo</h1>
    <p>Kradexo is a small independent brand that builds practical tools and games. Our aim is simple: make free versions of tools that are usually paid, so anyone can use them without signing up.</p>
    <h2>What we make</h2>
    <p>Web tools, browser extensions, VS Code extensions, Android apps and web games. Each tool does one job well, loads fast and works without an account.</p>
    <h2>How we think about privacy</h2>
    <p>Our tools are built to run on your device. For example, the JSON Formatter processes your JSON inside your browser; the text you paste is not sent to our servers.</p>
    <h2>Free to use</h2>
    <p>Our tools are free. To keep them running we may show ads or offer optional paid features in the future, and we will always say so clearly.</p>
    <h2>Get in touch</h2>
    <p>Feedback and ideas are welcome. See the <a href="/contact">contact page</a>.</p>
  </div>);
}
