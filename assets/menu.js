{
  const drawer = document.getElementById('drawer');
  const back = document.querySelector('.dr-backdrop');
  const btns = document.querySelectorAll('.menu-btn');
  const railMode = () => (document.body.classList.contains('rail') && matchMedia('(min-width:981px)').matches) ||
    (document.body.classList.contains('rail-fixed') && matchMedia('(min-width:1200px)').matches);
  let lastFocus = null;

  const open = () => {
    if (railMode()) return;
    lastFocus = document.activeElement;
    back.hidden = false;
    drawer.classList.add('open');
    requestAnimationFrame(() => back.classList.add('show'));
    btns.forEach(b => b.setAttribute('aria-expanded', 'true'));
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => (drawer.querySelector('[aria-current=page]') || drawer.querySelector('.dr-x'))?.focus({ preventScroll: true }), 60);
  };
  const close = (restore = true) => {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); back.classList.remove('show');
    btns.forEach(b => b.setAttribute('aria-expanded', 'false'));
    document.documentElement.style.overflow = '';
    setTimeout(() => { back.hidden = true; }, 260);
    if (restore && lastFocus) lastFocus.focus({ preventScroll: true });
  };

  btns.forEach(b => b.addEventListener('click', open));
  document.querySelectorAll('[data-dr-close]').forEach(el => el.addEventListener('click', () => close()));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !drawer.classList.contains('open')) return;
    close();
  });
  // keep keyboard focus inside the open drawer
  drawer.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !drawer.classList.contains('open')) return;
    const f = [...drawer.querySelectorAll('a[href],button:not([disabled])')].filter(x => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  // in-page links close the drawer
  drawer.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    close(false);
    history.pushState(null, '', a.getAttribute('href'));
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
      t.focus({ preventScroll: true });
    }, 0);
  });

  // nested groups
  drawer.querySelectorAll('.dr-toggle').forEach(t => t.addEventListener('click', () => {
    const on = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(on));
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  }));

  // highlight the section in view (home page)
  const spy = [...drawer.querySelectorAll('a[data-spy]')];
  if (spy.length && 'IntersectionObserver' in window) {
    const map = new Map(spy.map(a => [a.dataset.spy, a]));
    const seen = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => seen.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
      let best = null, r = 0;
      for (const [id, v] of seen) if (v > r) { r = v; best = id; }
      spy.forEach(a => a.classList.toggle('is-here', a.dataset.spy === best));
    }, { threshold: [0, .15, .3, .5], rootMargin: '-20% 0px -45% 0px' });
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
  for (const q of ['(min-width:981px)', '(min-width:1200px)']) matchMedia(q).addEventListener('change', () => { if (railMode()) close(false); });
}
