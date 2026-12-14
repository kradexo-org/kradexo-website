// Header ka search (Ctrl+K) aur Tools menu. Main site aur tool pages dono par chalta hai.
(() => {
  if (window.__kradexoHeader) return;
  window.__kradexoHeader = true;
  let dialog, input, list, items, active = 0, enterPending = false;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function render() {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    const found = (items || []).filter((i) => words.every((w) => i.text.includes(w)));
    active = Math.min(active, Math.max(found.length - 1, 0));
    if (enterPending && items) { enterPending = false; if (found[active]) location.href = found[active].href; }
    list.innerHTML = found.map((i, n) => `<li><a href="${esc(i.href)}" aria-selected="${n === active}">${esc(i.name)}<span>${esc(i.topic)} · ${esc(i.description)}${i.site ? ` · opens ${esc(i.site)} ↗` : ''}</span></a></li>`).join('')
      || `<p>${items ? 'No tool matches that.' : 'Loading…'}</p>`;
  }
  async function open() {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'finder';
      dialog.setAttribute('aria-label', 'Search tools');
      dialog.innerHTML = '<input type="search" placeholder="Search tools, e.g. concrete or JSON" aria-label="Search tools"><ul></ul><div class="keys"><span>↑↓ to move</span><span>Enter to open</span><span>Esc to close</span></div>';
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
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    }
    input.value = '';
    active = 0;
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

  // Menu khulte hi: bade screen par poora tree, phone par band accordion
  document.addEventListener('toggle', (e) => {
    if (!e.target.matches?.('.tools-menu') || !e.target.open) return;
    const wide = matchMedia('(min-width: 641px)').matches;
    e.target.querySelectorAll('.mega-topic').forEach((d) => { d.open = wide; });
  }, true);

  const onScroll = () => root.toggleAttribute('data-scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Card par mouse ke peeche chalti roshni aur halka 3D jhukav
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.target.closest?.('.card, .cards a');
    if (!card) return;
    const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty('--mx', x + 'px');
    card.style.setProperty('--my', y + 'px');
    if (!card.classList.contains('topic')) return;
    card.style.setProperty('--ry', ((x / r.width - 0.5) * 5).toFixed(2) + 'deg');
    card.style.setProperty('--rx', ((0.5 - y / r.height) * 5).toFixed(2) + 'deg');
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const set = e.target.closest('[data-theme-set]');
    if (set) { const menu = set.closest('details'); menu.open = false; choose(set.dataset.themeSet, menu); }
    if (e.target.closest('[data-search]')) open();
    document.querySelectorAll('.site-bar > details[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
  });
})();
