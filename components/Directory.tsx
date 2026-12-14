'use client';
import { useState } from 'react';
import { ITEMS, TOPICS, type Topic } from '@/lib/site';
import { ToolCard } from './ToolCard';

// /tools ka search + topic filter, har topic ke andar group-wise list.
export function Directory() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const topics = Object.keys(TOPICS) as Topic[];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = ITEMS.filter(i => {
    const text = `${i.name} ${i.description} ${i.group} ${TOPICS[i.topic].name} ${i.words ?? ''}`.toLowerCase();
    return words.every(w => text.includes(w)) && (filter === 'All' || TOPICS[i.topic].name === filter || i.group === filter);
  });
  return (
    <div className="container directory">
      <label className="search">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools, e.g. concrete or JSON" aria-label="Filter tools" />
      </label>
      <div className="chips" role="group" aria-label="Topic">
        {['All', ...topics.flatMap(t => [TOPICS[t].name, ...TOPICS[t].groups])].map(c => (
          <button key={c} type="button" className="chip" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>
      {topics.map(t => {
        const items = shown.filter(i => i.topic === t);
        if (!items.length) return null;
        const groups = TOPICS[t].groups.length ? TOPICS[t].groups : [''];
        return (
          <section key={t} className="group">
            <div className="group-head"><h2>{TOPICS[t].name}</h2>{TOPICS[t].href && <a href={TOPICS[t].href}>See all →</a>}</div>
            {groups.map(g => {
              const list = items.filter(i => i.group === g);
              if (!list.length) return null;
              return (
                <div key={g}>
                  {g && <h3 className="group-label">{g}</h3>}
                  <div className="grid">{list.map(i => <ToolCard key={i.slug} item={i} />)}</div>
                </div>
              );
            })}
          </section>
        );
      })}
      {!shown.length && <p className="empty">No tool matches “{query}”. Try another word.</p>}
    </div>
  );
}
