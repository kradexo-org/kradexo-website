// Install (PWA): tool page par tool ka app, category page par category ka, chahein to poora Kradexo.
(() => {
  if (window.kxInstall) return;
  window.kxInstall = true;
  let ask = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; });
  const manifestHref = () => document.querySelector('link[rel=manifest]')?.getAttribute('href') || '/manifest.webmanifest';
  const HELP = '<p><b>iPhone / iPad (Safari):</b> tap Share, then "Add to Home Screen".</p><p><b>Android (Chrome):</b> open the ⋮ menu, then "Install app" or "Add to Home screen".</p><p><b>Computer:</b> use the install icon at the right of the address bar.</p><p>If you already installed the full Kradexo app, your browser may not offer a second one. Remove it first if you want only this one.</p>';
  const CSS = 'dialog.kx-install{border:0;border-radius:16px;padding:20px;max-width:min(380px,calc(100vw - 32px));background:#fff;color:#0f172a;font:15px/1.5 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.35)}dialog.kx-install::backdrop{background:rgba(10,15,28,.55)}dialog.kx-install h2{margin:0 0 12px;font-size:1.15rem}dialog.kx-install p{margin:0 0 8px;font-size:.88rem}dialog.kx-install button{display:block;width:100%;margin-top:8px;padding:11px;border-radius:10px;border:1px solid #cbd5e1;background:transparent;color:inherit;font:600 .95rem system-ui;cursor:pointer}dialog.kx-install button.main{background:#06718a;border-color:#06718a;color:#fff}@media(prefers-color-scheme:dark){dialog.kx-install{background:#121a2b;color:#e8edf7}}';
  let box = null;
  function show(title, html, buttons) {
    if (!box) {
      document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
      box = Object.assign(document.createElement('dialog'), { className: 'kx-install install' });
      box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
      document.body.append(box);
    }
    box.innerHTML = '<h2></h2>' + html;
    box.querySelector('h2').textContent = title;
    for (const [label, run, main] of [...buttons, ['Close', () => box.close()]]) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label, className: main ? 'main' : '' });
      b.addEventListener('click', run);
      box.append(b);
    }
    if (!box.open) box.showModal();
  }
  async function installThis(name) {
    if (!ask) return show('Install ' + name, HELP, []);
    box?.close();
    ask.prompt();
    await ask.userChoice.catch(() => {});
    ask = null;
  }
  const nameOf = async (href) => { try { return (await (await fetch(href)).json()).name; } catch { return ''; } };
  async function open() {
    if (manifestHref() === '/manifest.webmanifest') return installThis('Kradexo');
    const name = (await nameOf(manifestHref())) || 'this page';
    const buttons = [['Only ' + name.replace(/^Kradexo /, ''), () => installThis(name), true]];
    // tool ya game page par: uski poori category ka app bhi (uska apna page khol kar)
    const topic = location.pathname.split('/')[1];
    if (manifestHref().includes('/tool-')) {
      const category = await nameOf('/manifests/' + topic + '.webmanifest');
      if (category) buttons.push(['All ' + category.replace(/^Kradexo /, '') + ' (category app)', () => { location.href = '/' + topic + '?install=1'; }]);
    }
    buttons.push(['Full Kradexo (everything)', () => { location.href = '/?install=1'; }]);
    show('Install app', '<p>Which app do you want on your device?</p>', buttons);
  }
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-install]')) { e.preventDefault(); open(); } });
  // Category ya "Full Kradexo" chunne ke baad us page par: browser install ke liye ek tap maangta hai
  if (new URLSearchParams(location.search).get('install') === '1') {
    nameOf(manifestHref()).then((n) => {
      const name = n || 'Kradexo';
      show('Install ' + name, '<p>One more tap to add it to your device.</p>', [['Install ' + name, () => installThis(name), true]]);
    });
  }
})();
