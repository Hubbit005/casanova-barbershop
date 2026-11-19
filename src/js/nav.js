// Nawigacja v2: kolor zależny od sekcji pod paskiem, menu pełnoekranowe (< 1024 px),
// chowanie przy przewijaniu w dół i powrót przy przewijaniu w górę (punkt 14 README).
import { getLenis } from './motion.js';

export function initNav() {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  const toggle = nav.querySelector('[data-nav-toggle]');
  const menu = nav.querySelector('[data-nav-menu]');
  const pageTheme = document.body.dataset.theme || 'dark';

  // --- kolor paska: motyw sekcji, która jest pod środkiem paska ---
  const themed = () => [...document.querySelectorAll('[data-theme]')].filter((el) => el !== nav && el !== document.body && !nav.contains(el));
  let sections = themed();
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const probe = nav.offsetHeight / 2;
    let theme = pageTheme;
    let hero = false;
    // ostatnia w kolejności dokumentu sekcja, która przykrywa linię paska (nakładające się sekcje: wygrywa późniejsza)
    for (const el of sections) {
      const r = el.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { theme = el.dataset.theme; hero = el.hasAttribute('data-nav-hero'); }
    }
    if (nav.dataset.theme !== theme) nav.dataset.theme = theme;
    nav.toggleAttribute('data-hero', hero);

    // --- chowanie / powrót ---
    const y = window.scrollY;
    const atTop = y < 8;
    nav.classList.toggle('is-scrolled', !atTop && !hero);
    if (atTop) nav.classList.remove('is-hidden');
    else if (Math.abs(y - lastY) > 4) nav.classList.toggle('is-hidden', y > lastY && y > nav.offsetHeight);
    lastY = y;
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', () => { sections = themed(); request(); });
  getLenis()?.on('scroll', request);
  update();

  // --- menu pełnoekranowe ---
  if (!toggle || !menu) return;
  const mq = window.matchMedia('(max-width: 1023.98px)');
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.visually-hidden').textContent = open ? 'Zamknij menu' : 'Menu';
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const lenis = getLenis();
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) menu.querySelector('a')?.focus();
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a') && nav.classList.contains('is-open')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  // pułapka fokusu w otwartym menu (toggle + linki + przycisk rezerwacji)
  nav.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !nav.classList.contains('is-open')) return;
    const items = [...nav.querySelectorAll('button, a[href]')].filter((el) => el.offsetParent !== null);
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  mq.addEventListener?.('change', () => setOpen(false));
}
