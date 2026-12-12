{
  const root = document.documentElement;
  const setLang = (l, save) => {
    root.dataset.lang = l; root.lang = l;
    for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.l === l));
    const t = root.dataset['title' + (l === 'de' ? 'De' : 'En')];
    if (t) document.title = t;
    if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  };
  let start = 'en';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const s = localStorage.getItem('lang');
    start = q === 'de' || q === 'en' ? q : s || ((navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en');
  } catch (e) {}
  setLang(start, false);
  for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => setLang(b.dataset.l, true));
  // keep the active project visible in the mobile chip bar
  const cur = document.querySelector('.plist a[aria-current=page]');
  if (cur && matchMedia('(max-width:980px)').matches) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
}
