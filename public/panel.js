// Tool ki patti, sab tools aur calculators ke liye: mode, Reset, Share, Copy; naap yaad rakhna; phone par result neeche chipka.
(() => {
  const KEPT = ['number', 'range', 'select-one', 'checkbox', 'color', 'date', 'time']; // likha hua text yaad ya share nahi hota
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const read = (el) => (el.type === 'checkbox' ? (el.checked ? '1' : '0') : el.value);
  // React ke inputs bhi badlaav dekhen, isliye asli setter se value daalte hain
  const write = (el, v) => {
    if (el.type === 'checkbox') { if (el.checked !== (v === '1')) el.click(); return; }
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  // Icon buttons: tooltip (data-tip) mein naam; flash wahi tooltip badal kar dikhata hai
  const flash = (button, text) => {
    if (button.classList.contains('tb-icon')) {
      const was = button.dataset.label ?? (button.dataset.label = button.dataset.tip);
      button.dataset.tip = text; button.classList.add('tb-flash');
      setTimeout(() => { button.dataset.tip = was; button.classList.remove('tb-flash'); }, 1800);
      return;
    }
    const was = button.dataset.label ?? (button.dataset.label = button.textContent);
    button.textContent = text;
    setTimeout(() => { button.textContent = was; }, 1800);
  };
  const svg = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    Reset: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    Share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
    Expand: svg('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
    Exit: svg('<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>'),
    'Copy result': svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    Install: svg('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>'),
  };
  const copy = (button, text, done) => navigator.clipboard?.writeText(text).then(() => flash(button, done), () => flash(button, 'Could not copy'));

  async function init() {
    const panel = document.querySelector('main .tool, .tool-page .tool');
    if (!panel || panel.dataset.ready) return;
    panel.dataset.ready = '1';
    panel.classList.add('tool-panel');
    let bar = panel.querySelector(':scope > .tool-bar');
    if (!bar) { bar = make('div', { className: 'tool-bar' }); bar.setAttribute('role', 'toolbar'); panel.prepend(bar); }

    const calc = panel.querySelector('form[data-calc]');
    const fields = () => [...panel.querySelectorAll('input, select')].filter((el) => KEPT.includes(el.type) && (el.id || el.name));
    const id = (el) => el.name || el.id.replace(/^t-/, '');
    const defaults = new Map(fields().map((el) => {
      if (!calc) return [id(el), read(el)];
      if (el.type === 'select-one') return [id(el), ([...el.options].find((o) => o.defaultSelected) ?? el.options[0]).value];
      return [id(el), el.type === 'checkbox' ? (el.defaultChecked ? '1' : '0') : el.defaultValue];
    }));
    const apply = (get) => fields().forEach((el) => { const v = get(id(el)); if (v != null) write(el, v); });

    // Link mein naap hon to wahi; nahi to pichhli baar wale
    const key = 'kx-form:' + location.pathname, query = new URLSearchParams(location.search);
    if ([...defaults.keys()].some((k) => query.has(k))) apply((k) => query.get(k));
    else { try { const saved = JSON.parse(localStorage.getItem(key)); if (saved) apply((k) => saved[k]); } catch {} }
    const save = () => { try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(fields().map((el) => [id(el), read(el)])))); } catch {} };
    panel.addEventListener('input', save);
    panel.addEventListener('change', save);

    if (calc) {
      try {
        const { CALCS } = await import('/home/calcs.js');
        const shown = CALCS[calc.dataset.calc].inputs.flatMap((f) => Object.keys(f.show ?? {}));
        const mode = shown.length ? calc.elements.namedItem(shown[0]) : null;
        if (mode?.options) {
          const press = () => bar.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode.value)));
          for (const option of mode.options) {
            const b = make('button', { type: 'button', textContent: option.textContent });
            b.dataset.mode = option.value;
            b.addEventListener('click', () => write(mode, option.value));
            bar.append(b);
          }
          mode.addEventListener('change', press);
          mode.closest('.field').hidden = true;
          press();
        }
      } catch {}
    }

    const end = make('span', { className: 'tb-end' });
    bar.append(end);
    const button = (label, run) => {
      const b = make('button', { type: 'button', className: 'tb-icon', innerHTML: ICONS[label] });
      b.dataset.tip = label; b.setAttribute('aria-label', label);
      b.addEventListener('click', () => run(b)); end.append(b); return b; };
    if (defaults.size) button('Reset', () => { apply((k) => defaults.get(k)); try { localStorage.removeItem(key); } catch {} });
    // Expand: full screen width (same key and rules as the React tool pages); icon just before Share. Wide screens only (CSS).
    const setWide = (on) => { const d = document.documentElement; if (on) d.dataset.wide = '1'; else delete d.dataset.wide; try { localStorage.setItem('kx-wide', on ? '1' : '0'); } catch {} dispatchEvent(new Event('kx-wide')); requestAnimationFrame(() => dispatchEvent(new Event('resize'))); };
    const ex = button('Expand', () => setWide(document.documentElement.dataset.wide !== '1'));
    ex.classList.add('tb-expand');
    const syncWide = () => { const on = document.documentElement.dataset.wide === '1', l = on ? 'Exit' : 'Expand'; ex.innerHTML = ICONS[l]; ex.dataset.tip = l; ex.setAttribute('aria-label', on ? 'Exit full width' : 'Expand to full width'); ex.setAttribute('aria-pressed', String(on)); };
    addEventListener('kx-wide', syncWide); syncWide();
    if (!window.kxEsc) { window.kxEsc = 1; addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.dataset.wide === '1') setWide(false); }); }
    button('Share', async (b) => {
      const url = new URL(location.pathname, location.origin);
      fields().forEach((el) => url.searchParams.set(id(el), read(el)));
      const data = { title: document.querySelector('h1').textContent, url: url.href };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return navigator.share(data).catch(() => {});
      copy(b, url.href, 'Link copied');
    });

    const result = panel.querySelector('#result, .result');
    const own = ['copy', 'print'].map((n) => panel.querySelector('#' + n)).filter(Boolean);
    if (own.length) end.append(...own);
    else if (result) button('Copy result', (b) => copy(b, result.innerText.replace(/\n(Copy|Copied)$/, ''), 'Copied'));

    // Install patti mein sabse aakhir mein (kaam install.js karta hai)
    button('Install', () => {}).dataset.install = '';

    // Phone par: result screen se bahar ho to neeche ek chhoti patti
    if (!result) return;
    const peek = make('button', { type: 'button', className: 'result-peek', hidden: true });
    peek.addEventListener('click', () => result.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    document.body.append(peek);
    const summary = () => {
      const head = result.querySelector('#headline, .big, dl > div, pre');
      if (!head) return '';
      if (head.matches('dl > div')) return `${head.querySelector('dt').textContent}: ${head.querySelector('dd').textContent}`;
      return head.textContent.trim().split('\n')[0].slice(0, 60);
    };
    let touched = false;
    const show = () => { const text = summary(); peek.textContent = text + '  ↓'; peek.hidden = !touched || !text || result.getBoundingClientRect().top < innerHeight - 90; };
    addEventListener('scroll', show, { passive: true });
    addEventListener('resize', show);
    new MutationObserver(show).observe(result, { subtree: true, childList: true, characterData: true });
    panel.addEventListener('input', () => { touched = true; show(); });
  }
  window.kxPanel = () => { init(); };
  init();
})();
