import './styles/base.css';
import './styles/nav.css';
import './styles/perfume-page.css';
import './styles/footer.css';

import { initMotion, gsap, reducedMotion, scrollTo } from './js/motion.js';
import { initNav } from './js/nav.js';
import { initDemoLinks } from './js/toast.js';
import { initSignupForm } from './js/perfume/form.js';

initMotion();
initNav();
initDemoLinks();
initSignupForm();

// Teksty paneli wjeżdżają i odpływają w rytmie przewijania (także bez 3D)
if (!reducedMotion()) {
  gsap.utils.toArray('.panel__box').forEach((box) => {
    gsap.timeline({
      scrollTrigger: { trigger: box.parentElement, start: 'top 88%', end: 'bottom 12%', scrub: 0.6 },
    })
      .fromTo(box, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power2.out' })
      .to(box, { duration: 0.36 })
      .to(box, { autoAlpha: 0, y: -60, duration: 0.32, ease: 'power2.in' });
  });
}

// Bez 3D (ograniczony ruch, brak WebGL, przed wczytaniem): przyciski przewijają do rozdziałów
const target = (g) => (g < 0 ? '#pintro-title' : g >= 3 ? '#signup-title' : `#ch${g + 1}-title`);
let app = null;
const fallback = (g) => {
  const el = document.querySelector(target(g));
  scrollTo(el?.closest('section, article') || el, { immediate: reducedMotion(), onComplete: () => el?.focus({ preventScroll: true }) });
};
document.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { if (!app) fallback(Number(b.dataset.pick)); }));
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { if (!app) fallback(Number(b.dataset.go)); }));
// przełącznik zapachów widoczny po zjechaniu z wstępu także bez 3D (sterowanie przejmuje scena, jeśli się wczyta)
const pnav = document.querySelector('[data-pnav]');
window.addEventListener('scroll', () => { if (!app) pnav?.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.5); }, { passive: true });

// Scena 3D: ładowana leniwie, dopiero po wczytaniu strony (Three.js nie blokuje pierwszego ekranu)
if (!reducedMotion()) {
  const load = () => import('./js/perfume/app.js').then((m) => { app = m.startPerfumeApp(); });
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
  if (document.readyState === 'complete') idle(load, { timeout: 1500 });
  else window.addEventListener('load', () => idle(load, { timeout: 1500 }), { once: true });
}
