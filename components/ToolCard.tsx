import { TOPICS, type Item } from '@/lib/site';
import { Icon } from './Icons';

export function ToolCard({ item }: { item: Item }) {
  return (
    <a className="card" href={item.href}>
      <span className={`icon ${item.topic}`}><Icon name={item.icon} /></span>
      <span>
        <span className="label">{item.group || TOPICS[item.topic].name}</span><h3>{item.name}</h3><p>{item.description}</p>
        {item.href.startsWith('http') && <span className="ext" title={`Opens on ${new URL(item.href).host}`}><span aria-hidden="true">↗</span>{` on ${new URL(item.href).host}`}</span>}
      </span>
    </a>
  );
}
