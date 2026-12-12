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
  if (new URLSearchParams(location.search).get('lang') === 'de') {
    const c = document.querySelector('link[rel=canonical]'); if (c) c.href = c.href.split('?')[0] + '?lang=de';
    const d = document.querySelector('meta[name=description]'); if (d && d.dataset.de) d.content = d.dataset.de;
  }
  let start = 'en';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const s = localStorage.getItem('lang');
    start = q === 'de' || q === 'en' ? q : s || ((navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en');
  } catch (e) {}
  setLang(start, false);
  for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => setLang(b.dataset.l, true));
  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
}
