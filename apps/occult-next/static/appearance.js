/* Shared pre-paint and runtime appearance policy. No user data is stored. */
(() => {
  const key = 'occult-next.theme';
  const media = window.matchMedia('(prefers-color-scheme: light)');
  const parse = value => value === 'light' || value === 'dark' ? value : 'system';
  const read = () => { try { return parse(localStorage.getItem(key)); } catch { return 'system'; } };
  let preference = read();
  const listeners = new Set();
  const apply = () => {
    const effective = preference === 'system' ? (media.matches ? 'light' : 'dark') : preference;
    document.documentElement.dataset.theme = effective;
    document.documentElement.style.colorScheme = effective;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', effective === 'light' ? '#D2DED4' : '#122A25');
    listeners.forEach(listener => listener(preference, effective));
  };
  const set = value => {
    preference = parse(value);
    try { if (preference === 'system') localStorage.removeItem(key); else localStorage.setItem(key, preference); } catch { /* unavailable */ }
    apply();
  };
  media.addEventListener('change', () => { if (preference === 'system') apply(); });
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) { preference = read(); apply(); } });
  window.occultAppearance = { get: () => preference, set, subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); } };
  apply();
})();
