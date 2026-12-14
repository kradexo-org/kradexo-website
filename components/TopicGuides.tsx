import { GUIDES, guidePath } from '@/lib/guides';

export function TopicGuides({ topic }: { topic: string }) {
  const list = GUIDES.filter(g => g.topic === topic);
  if (!list.length) return null;
  return (
    <section className="container guides-list">
      <h2>Guides</h2>
      <ul>{list.map(g => <li key={g.slug}><a href={guidePath(g)} lang={g.lang}>{g.title}</a></li>)}</ul>
    </section>
  );
}
