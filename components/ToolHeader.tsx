import { Icon } from './Icons';

// JSON Formatter jaisa header: tool aur game pages par site header ki jagah yahi ek line.
export function ToolHeader({ icon, name, tagline, back = '/tools', backLabel = 'All tools' }: { icon: string; name: string; tagline: string; back?: string; backLabel?: string }) {
  return (
    <header className="tool-header">
      <a className="th-btn back" href={back} aria-label={backLabel}>←<span>{backLabel}</span></a>
      <span className="th-icon"><Icon name={icon} /></span>
      <div className="th-name"><h1>{name}</h1><small>by <a href="/">Kradexo</a></small></div>
      <p className="th-tagline">{tagline}</p>
      <a className="th-btn th-feedback" href="/contact" aria-label="Feedback">✎<span>Feedback</span></a>
      <span className="th-badge" title="What you type stays in your browser">Private · Local</span>
      <details className="theme">
        <summary aria-label="Theme">◐</summary>
        <div className="site-menu">{['light', 'dark', 'system'].map(t => <button key={t} type="button" data-theme-set={t} aria-pressed="false">{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
      </details>
      <button type="button" className="th-btn th-install" data-install aria-label="Install app">⤓<span>Install</span></button>
    </header>
  );
}
