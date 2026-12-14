import { ITEMS, TOPICS, type Topic } from '@/lib/site';
import { Icon } from './Icons';

// Topic -> group -> tool. Home aur /tools dono yahi dikhate hain.
export function TopicPanels() {
  return (
    <div className="topics">
      {(Object.keys(TOPICS) as Topic[]).map(t => {
        const topic = TOPICS[t];
        const items = ITEMS.filter(i => i.topic === t);
        const groups = topic.groups.length ? topic.groups : [''];
        return (
          <article key={t} className={`panel-topic ${t}`} data-reveal="">
            <a className="panel-head" href={topic.href}>
              <span className={`icon ${t}`}><Icon name={topic.icon} /></span>
              <span><h3>{topic.name}</h3><p>{topic.blurb}</p></span>
              <span className="count">{`${items.length} ${items.length === 1 ? 'tool' : 'tools'} →`}</span>
            </a>
            {groups.map(g => (
              <div key={g} className="subgroup">
                {g && <h4><a href={`${topic.href}#${g.toLowerCase()}`}>{g}</a></h4>}
                <ul>
                  {items.filter(i => i.group === g).map(i => (
                    <li key={i.slug}><a href={i.href}><Icon name={i.icon} />{i.name}{i.href.startsWith('http') ? ' ↗' : ''}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </article>
        );
      })}
    </div>
  );
}
