// Calculator aur Bagh Chal ke static pages: tool header aur patti, pehle paint se pehle.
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
    head.insertAdjacentHTML('beforeend', '<button type="button" class="th-btn th-install" data-install aria-label="Install app">⤓<span>Install</span></button>');
    main.querySelector('a.back')?.remove();
    (main.querySelector('.banner') ?? lead)?.remove();
    main.querySelector('.hd')?.remove();
    lead?.remove();
    main.prepend(head);
    const controls = main.querySelector('#game .controls');
    if (controls) {
      const share = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Share' });
      share.addEventListener('click', () => {
        const url = location.origin + location.pathname;
        if (navigator.share && matchMedia('(pointer: coarse)').matches) return navigator.share({ title: document.title, url }).catch(() => {});
        navigator.clipboard?.writeText(url).then(() => { share.textContent = 'Link copied'; setTimeout(() => (share.textContent = 'Share'), 1800); }, () => {});
      });
      controls.append(share);
    }
    const tool = main.querySelector('form[data-calc]') && main.querySelector('.tool');
    if (!tool) return;
    // patti ki jagah pehle hi bana do, taaki page khisake nahi; button panel.js bharta hai
    const bar = Object.assign(document.createElement('div'), { className: 'tool-bar' });
    bar.setAttribute('role', 'toolbar');
    tool.classList.add('tool-panel');
    tool.prepend(bar);
    const mode = tool.querySelector('select[name="shape"]');
    if (mode) mode.closest('.field').hidden = true;
    document.head.append(Object.assign(document.createElement('script'), { src: '/panel.js' }));
  };
  build(); // body ke ant mein bina defer chalta hai, pehle paint se pehle
})();
