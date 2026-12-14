import { TOPICS, type Item } from '@/lib/site';
import { Icon } from './Icons';
import { groupColours } from '@/lib/themes';

export function ToolCard({ item }: { item: Item }) {
  return (
    <a className="card tool-card" href={item.href} style={groupColours('tools', item.topic, item.group, item.slug)}>
      <span className="icon tinted"><Icon name={item.icon} /></span>
      <span>
        <span className="label">{item.group || TOPICS[item.topic].name}</span><h3>{item.name}</h3><p>{item.description}</p>
        {item.href.startsWith('http') && <span className="ext" title={`Opens on ${new URL(item.href).host}`}><span aria-hidden="true">↗</span>{` on ${new URL(item.href).host}`}</span>}
      </span>
    </a>
  );
}
