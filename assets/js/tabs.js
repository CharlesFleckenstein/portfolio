(() => {
  const bar = document.querySelector('[data-tabs]');
  if (!bar) return;
  const tabs = [...bar.querySelectorAll('[role="tab"]')];
  const panelOf = t => document.getElementById(t.getAttribute('aria-controls'));

  const show = tab => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      panelOf(t).hidden = !on;
    }
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      show(t);
      history.replaceState(null, '', '#' + t.dataset.hash);
      if (bar.getBoundingClientRect().top < 40) bar.scrollIntoView({ block: 'start' });
    });
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      next.click();
      next.focus();
    });
  });

  document.querySelectorAll('[data-tab-link]').forEach(a => a.addEventListener('click', e => {
    const t = tabs.find(x => x.dataset.hash === a.dataset.tabLink);
    if (!t) return;
    e.preventDefault();
    show(t);
    history.replaceState(null, '', '#' + t.dataset.hash);
    bar.scrollIntoView({ block: 'start' });
    t.focus({ preventScroll: true });
  }));

  show(tabs.find(t => '#' + t.dataset.hash === location.hash) || tabs[0]);
})();
