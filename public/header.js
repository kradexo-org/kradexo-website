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
      dialog.innerHTML = '<input type="search" placeholder="Search tools, e.g. concrete or JSON" aria-label="Search tools"><ul></ul>';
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
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-search]')) open();
    document.querySelectorAll('.site-header details[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
  });
})();
