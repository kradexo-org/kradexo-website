import type { Item } from '@/lib/site';
import { Icon } from './Icons';

export function ToolCard({ item }: { item: Item }) {
  return (
    <a className="card" href={item.href}>
      <span className={`icon ${item.topic}`}><Icon name={item.icon} /></span>
      <span>
        <h3>{item.name}</h3><p>{item.description}</p>
        {item.href.startsWith('http') && <span className="ext" title={new URL(item.href).host}>Opens on its own site <span aria-hidden="true">↗</span></span>}
      </span>
    </a>
  );
}
