// Header ka search (Ctrl+K) aur Tools menu. Main site aur tool pages dono par chalta hai.
(() => {
  if (window.__kradexoHeader) return;
  window.__kradexoHeader = true;
  let dialog, input, list, items, active = 0, enterPending = false, kind = '';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function render() {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    const found = (items || []).filter((i) => (!kind || i.type === kind) && words.every((w) => i.text.includes(w)));
    active = Math.min(active, Math.max(found.length - 1, 0));
    if (enterPending && items) { enterPending = false; if (found[active]) location.href = found[active].href; }
    list.innerHTML = found.map((i, n) => `<li><a href="${esc(i.href)}" aria-selected="${n === active}">${esc(i.name)}<span>${esc(i.topic)} · ${esc(i.description)}${i.site ? ` · opens ${esc(i.site)} ↗` : ''}</span></a></li>`).join('')
      || `<p>${items ? 'No tool matches that.' : 'Loading…'}</p>`;
  }
  function setKind(k) {
    kind = k;
    dialog.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === k)));
  }
  async function open(start = '') {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'finder';
      dialog.setAttribute('aria-label', 'Search tools');
      dialog.innerHTML = '<input type="search" placeholder="Search, e.g. concrete, jaap or puzzle" aria-label="Search tools"><div class="kinds" role="group" aria-label="Type">' + [['', 'All'], ['tool', 'Tools'], ['game', 'Games'], ['guide', 'Blogs']].map(([k, n]) => `<button type="button" data-kind="${k}">${n}</button>`).join('') + '</div><ul></ul><div class="keys"><span>↑↓ to move</span><span>Enter to open</span><span>Esc to close</span></div>';
      document.body.append(dialog);
      input = dialog.querySelector('input');
      list = dialog.querySelector('ul');
      input.addEventListener('input', () => { active = 0; render(); });
      input.addEventListener('keydown', (e) => {
        const links = list.querySelectorAll('a');
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!links.length) return;
          active = (active + (e.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length;
          render();
          list.querySelectorAll('a')[active].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (links[active]) location.href = links[active].href;
          else if (!items) enterPending = true; // index abhi load ho raha hai
        }
      });
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
        const pick = e.target.closest('[data-kind]');
        if (pick) { setKind(pick.dataset.kind); active = 0; render(); input.focus(); }
      });
    }
    input.value = '';
    active = 0;
    setKind(['tool', 'game', 'guide'].includes(start) ? start : '');
    render();
    if (!dialog.open) dialog.showModal();
    input.focus();
    if (!items) {
      try { items = await (await fetch('/search-index.json')).json(); } catch { location.href = '/tools'; return; }
      render();
    }
  }
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const pref = () => { try { const t = localStorage.getItem('kx-theme'); return t === 'light' || t === 'dark' ? t : 'system'; } catch { return root.dataset.themePref || 'system'; } };
  function paint(p) {
    root.dataset.themePref = p;
    root.dataset.theme = p === 'system' ? (dark.matches ? 'dark' : 'light') : p;
    document.querySelectorAll('[data-theme-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === p)));
  }
  function choose(p, from) {
    try { if (p === 'system') localStorage.removeItem('kx-theme'); else localStorage.setItem('kx-theme', p); } catch {}
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return paint(p);
    const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.classList.add('theme-switching');
    const t = document.startViewTransition(() => paint(p));
    t.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] },
      { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    )).catch(() => {});
    t.finished.finally(() => root.classList.remove('theme-switching'));
  }
  dark.addEventListener('change', () => paint(pref()));
  addEventListener('pageshow', () => paint(pref()));
  addEventListener('storage', () => paint(pref()));
  paint(pref());

  const onScroll = () => root.toggleAttribute('data-scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Card par mouse ke peeche chalti roshni aur halka 3D jhukav
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.target.closest?.('.card, .cards a, .tile');
    if (!card) return;
    const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty('--mx', x + 'px');
    card.style.setProperty('--my', y + 'px');
    if (document.querySelector('.tool-page, [data-calc], svg#board')) return;
    card.style.setProperty('--ry', ((x / r.width - 0.5) * 12).toFixed(2) + 'deg');
    card.style.setProperty('--rx', ((0.5 - y / r.height) * 12).toFixed(2) + 'deg');
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const set = e.target.closest('[data-theme-set]');
    if (set) { const menu = set.closest('details'); menu.open = false; choose(set.dataset.themeSet, menu); }
    const finder = e.target.closest('[data-search]');
    if (finder) open(finder.dataset.search);
    document.querySelectorAll('.site-bar > details[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
  });

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weak = navigator.connection?.saveData || (navigator.hardwareConcurrency || 8) < 4 || (navigator.deviceMemory || 8) < 4;
  if (!calm && !weak && document.querySelector('[data-scene]')) {
    const load = () => setTimeout(() => document.body.append(Object.assign(document.createElement('script'), { src: '/scene3d.js' })), 200);
    if (document.readyState === 'complete') load(); else addEventListener('load', load);
  }

  // ---- app (PWA): poori site ka ek app
  if (!document.querySelector('link[rel=manifest]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: '/manifest.webmanifest' }));
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
      const loaded = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin));
      reg.active?.postMessage({ save: [location.pathname, ...loaded] });
    }).catch(() => {});
  }
  // Topic ka app: browser manifest ka start_url na maane to saved topic par ek baar bhej do
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {} return null; };
  addEventListener('appinstalled', () => {
    const topic = document.querySelector('link[rel=manifest]')?.getAttribute('href')?.match(/\/manifests\/([a-z]+)\./)?.[1];
    store('kx-app-topic', topic ?? null);
    store('kx-app-done', null);
  });
  if (new URLSearchParams(location.search).get('from') === 'app') {
    const topic = store('kx-app-topic'), done = store('kx-app-done');
    store('kx-app-done', '1');
    if (!done && topic && /^[a-z]+$/.test(topic) && location.pathname === '/') location.replace('/' + topic);
  }
  let ask = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; });
  const installHelp = () => {
    let box = document.querySelector('dialog.install');
    if (!box) {
      box = Object.assign(document.createElement('dialog'), { className: 'finder install' });
      box.innerHTML = '<div><h2>Install Kradexo</h2><p><b>iPhone / iPad (Safari):</b> tap Share, then "Add to Home Screen".</p><p><b>Android (Chrome):</b> open the ⋮ menu, then "Install app" or "Add to Home screen".</p><p><b>Computer:</b> use the install icon at the right of the address bar.</p><p>Kradexo is one app. If you already installed it from another page, remove it first, then install again from the topic you want it to open on.</p><form method="dialog"><button>Close</button></form></div>';
      document.body.append(box);
    }
    box.showModal();
  };
  document.addEventListener('click', async (e) => {
    if (!e.target.closest?.('[data-install]')) return;
    if (ask) { ask.prompt(); await ask.userChoice.catch(() => {}); ask = null; } else installHelp();
  });
})();

// Calculator aur Bagh Chal ke static pages: unka heading usi tool header mein le jaate hain jo baaki tools par hai.
(() => {
  const build = () => {
    const main = document.querySelector('main'), h1 = main?.querySelector('h1'), lead = main?.querySelector('.lead');
    if (!h1 || !document.querySelector('[data-calc], svg#board') || document.querySelector('.tool-header')) return;
    const game = !!document.querySelector('svg#board');
    const head = document.createElement('header');
    head.className = 'tool-header';
    head.innerHTML = `<a class="th-btn back" href="${game ? '/games' : '/tools'}" aria-label="${game ? 'All games' : 'All tools'}">←<span>${game ? 'All games' : 'All tools'}</span></a>
      <span class="th-icon"></span><div class="th-name"><small>by <a href="/">Kradexo</a></small></div><p class="th-tagline"></p>
      <a class="th-btn th-feedback" href="/contact" aria-label="Feedback">✎<span>Feedback</span></a><span class="th-badge" title="What you type stays in your browser">Private · Local</span>`;
    const icon = main.querySelector('.hd-icon svg');
    if (icon) head.querySelector('.th-icon').append(icon); else head.querySelector('.th-icon').textContent = '♟';
    head.querySelector('.th-name').prepend(h1);
    head.querySelector('.th-tagline').textContent = lead?.textContent ?? '';
    const theme = document.querySelector('.site-header details.theme');
    if (theme) { theme.querySelector('summary').textContent = '◐'; head.append(theme); }
    main.querySelector('a.back')?.remove();
    (main.querySelector('.banner') ?? lead)?.remove();
    main.querySelector('.hd')?.remove();
    lead?.remove();
    main.prepend(head);
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', build) : build();
})();
