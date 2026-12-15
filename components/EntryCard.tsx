import type { CSSProperties } from 'react';
import { groupColours } from '@/lib/themes';
import { ITEMS } from '@/lib/site';
import type { Entry } from '@/lib/entries';
import { Icon } from './Icons';
import { ToolCard } from './ToolCard';

// Tool, guide ya game: har jagah ek hi card.
export function EntryCard({ entry }: { entry: Entry }) {
  if (entry.type === 'tool') return <ToolCard item={ITEMS.find(i => i.slug === entry.slug)!} />;
  const colours = entry.type === 'game' ? groupColours('games', undefined, entry.group) : groupColours('tools', entry.topic, entry.group);
  return (
    <a className="card tool-card" href={entry.href} style={colours as CSSProperties}>
      <span className="icon tinted"><Icon name={entry.icon} /></span>
      <span><span className="label">{entry.group}</span><h3>{entry.name}</h3><p>{entry.description}</p></span>
    </a>
  );
}
