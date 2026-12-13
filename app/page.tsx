import { HOME_META } from '@/lib/meta';
import Link from 'next/link';
import { ITEMS } from '@/lib/site';
import { ItemCard } from '@/components/Layout';

export const metadata = HOME_META;

export default function Home() {
  const live = ITEMS.filter(i => i.status === 'live');
  return (
    <>
      <section className="hero"><div className="container">
        <span className="pill">Free · No sign-up · Private</span>
        <h1>Simple, private tools<br />that <em>just work.</em></h1>
        <p className="lead">Kradexo builds small, fast tools and games. They run in your browser and your data stays on your device.</p>
        <div className="cta"><Link className="btn primary" href="/tools">Browse tools</Link><Link className="btn" href="/about">About Kradexo</Link></div>
      </div></section>
      <section className="container section">
        <h2>Live now</h2>
        <div className="grid">{live.map(i => <ItemCard key={i.slug} item={i} />)}
          <div className="card soon"><span className="tag">Coming soon</span><h3>More tools &amp; games</h3><p>Web tools, browser extensions and web games are on the way.</p></div>
        </div>
      </section>
      <section className="container section values">
        <div><h3>Private by design</h3><p>Tools process your input in the browser. We do not upload what you paste or open.</p></div>
        <div><h3>Fast and simple</h3><p>No sign-up, no clutter. Each tool does one job well.</p></div>
        <div><h3>Free to use</h3><p>Free versions of tools that are usually paid.</p></div>
      </section>
    </>
  );
}
