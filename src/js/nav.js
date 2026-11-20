// Nawigacja v3 (docs/projekt-v3/README.md, sekcja 1):
// - pasek przezroczysty i przyklejony przez cały scroll (bez chowania i bez tła),
// - kolor napisów zależny od sekcji pod paskiem: IntersectionObserver na cienkim pasie wysokości połowy paska,
//   motyw z data-nav-theme="dark|light" (a gdy go brak, z data-theme sekcji),
// - na stronie głównej, dopóki widać hero ([data-nav-hero]), „Rezerwacja” jest bez ramki,
// - menu pełnoekranowe na telefonie i tablecie (< 1024 px), ta sama kolejność.
import { getLenis } from './motion.js';

const themeOf = (el) => el.dataset.navTheme || el.dataset.theme;

export function initNav() {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  const toggle = nav.querySelector('[data-nav-toggle]');
  const menu = nav.querySelector('[data-nav-menu]');
  const pageTheme = document.body.dataset.theme || 'dark';

  // --- kolor paska ---
  const visible = new Set();
  let io;
  const pick = () => {
    // nakładające się sekcje: wygrywa późniejsza w kolejności dokumentu (zagnieżdżona albo przyklejona)
    let theme = pageTheme;
    let hero = false;
    let winner = null;
    for (const el of visible) {
      if (!winner || (winner.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) winner = el;
    }
    if (winner) { theme = themeOf(winner); hero = winner.hasAttribute('data-nav-hero'); }
    if (nav.dataset.theme !== theme) nav.dataset.theme = theme;
    nav.toggleAttribute('data-hero', hero);
  };
  const observe = () => {
    io?.disconnect();
    visible.clear();
    const probe = Math.round(nav.offsetHeight / 2);
    // pas o wysokości 1 px na środku paska nawigacji
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      pick();
    }, { rootMargin: `-${probe}px 0px -${Math.max(0, window.innerHeight - probe - 1)}px 0px` });
    document.querySelectorAll('[data-nav-theme], [data-theme]').forEach((el) => {
      if (el === nav || el === document.body || nav.contains(el)) return;
      io.observe(el);
    });
  };
  observe();
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(observe, 150); });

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
