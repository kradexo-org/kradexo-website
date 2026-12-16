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
  const flash = (button, text) => {
    const was = button.dataset.label ?? (button.dataset.label = button.textContent);
    button.textContent = text;
    setTimeout(() => { button.textContent = was; }, 1800);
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
    const button = (label, run) => { const b = make('button', { type: 'button', textContent: label }); b.addEventListener('click', () => run(b)); end.append(b); return b; };
    if (defaults.size) button('Reset', () => { apply((k) => defaults.get(k)); try { localStorage.removeItem(key); } catch {} });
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
    button('⤓ Install', () => {}).dataset.install = '';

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
