// Nawigacja: tło po zjechaniu poniżej hero, menu pełnoekranowe (< 1024 px), aktywna sekcja.
export function initNav() {
  const nav = document.querySelector('[data-nav]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.querySelector('[data-nav-menu]');
  // element, po którego minięciu pasek dostaje tło (hero strony głównej, intro podstrony perfum)
  const hero = document.querySelector('[data-nav-solid-after]');
  if (!nav) return;

  if (hero && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => {
      nav.classList.toggle('is-solid', !e.isIntersecting);
    }, { rootMargin: `-${nav.offsetHeight}px 0px 0px 0px`, threshold: 0 });
    io.observe(hero);
  } else if (!hero) {
    nav.classList.add('is-solid');
  }

  const mq = window.matchMedia('(max-width: 1023.98px)');
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.visually-hidden').textContent = open ? 'Zamknij menu' : 'Menu';
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) menu.querySelector('a')?.focus();
  };
  toggle?.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  menu?.addEventListener('click', (e) => {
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
    const items = [...nav.querySelectorAll('button, a[href]')];
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  mq.addEventListener?.('change', () => setOpen(false));

  // aktywna sekcja w menu
  const links = [...document.querySelectorAll('.nav__links a[href^="#"]')];
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const a = map.get(e.target.id);
        if (!a) continue;
        if (e.isIntersecting) {
          links.forEach((l) => l.removeAttribute('aria-current'));
          a.setAttribute('aria-current', 'true');
        } else if (a.getAttribute('aria-current')) {
          a.removeAttribute('aria-current');
        }
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
}
