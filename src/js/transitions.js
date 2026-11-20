// Przejścia między podstronami (README v2, sekcja 5, punkty 1, 3 i 10; v4: kurtyna loadera).
// 1. v4: przy przejściu na inną podstronę zjeżdża kurtyna ekranu ładowania (src/js/loader.js),
//    potem location.href; nowa strona startuje zakryta i loader odjeżdża po załadowaniu.
//    Kurtyna zastępuje dawne View Transitions i animację wyjścia GSAP (żeby nie było dwóch animacji naraz).
//    Tytuł strony wjeżdża, gdy loader odjeżdża: przechylony w 3D (rotateX 55°, oś na dole) prostuje się
//    na miejscu, po nim po kolei linia, podtytuł i zdjęcie (opóźnienie przekazywane do reveal.js).
// 3. „Dalej” to zwykły link, więc działa tym samym przejściem.
// 10. Przy dojeżdżaniu do końca strony napis „Dalej” rozciąga się i pochyla w perspektywie;
//    na samym końcu jeszcze jeden ruch kółkiem przenosi na następną stronę. Na telefonie tylko klik.
import { gsap, ScrollTrigger, reducedMotion, isSmall, isCoarse } from './motion.js';
import { setEnterDelay } from './reveal.js';
import { curtainTo, onLoaderLeave } from './loader.js';

let leaving = false;

export function navigateTo(href) {
  if (leaving) return;
  leaving = true;
  curtainTo(href);
}

// opóźnienie wejścia tytułu względem początku odjazdu loadera (0,8 s)
const TITLE_DELAY = 0.35;

export function initTransitions() {
  const root = document.documentElement;
  const title = document.querySelector('[data-page-title]');
  const lines = title ? [...title.querySelectorAll('.mega__line')] : [];

  bindLinks();
  window.addEventListener('pageshow', (e) => {
    // powrót z pamięci podręcznej (bfcache): można znowu wyjść z tej strony
    if (e.persisted) leaving = false;
  });

  if (reducedMotion()) {
    root.classList.remove('cv-title-wait');
    return;
  }

  const light = isSmall();
  if (lines.length) {
    gsap.set(lines, light
      ? { autoAlpha: 0, y: 40 }
      : { autoAlpha: 0, rotationX: 55, yPercent: 35, transformPerspective: 1000, transformOrigin: '50% 100%' });
  }
  root.classList.remove('cv-title-wait');
  setEnterDelay(TITLE_DELAY + (lines.length ? 0.55 : 0));

  onLoaderLeave(() => {
    if (lines.length) {
      gsap.to(lines, { autoAlpha: 1, rotationX: 0, yPercent: 0, y: 0, duration: 1.2, stagger: 0.1, delay: TITLE_DELAY });
    }
  });

  initDalejScroll();
}

// Kliknięcia w linki do innych podstron: kurtyna loadera, potem przejście
function bindLinks() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    if (a.hasAttribute('data-booksy') || a.hasAttribute('data-todo-link')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return; // kotwice na tej samej stronie
    e.preventDefault();
    navigateTo(url.href);
  });
}

// 10. „Dalej” jako przejście przewijaniem (tylko komputer z kółkiem/trackpadem)
function initDalejScroll() {
  const link = document.querySelector('[data-dalej]');
  const word = link?.querySelector('[data-dalej-title]');
  if (!link || !word || isSmall() || isCoarse()) return;
  const section = link.closest('.dalej') || link;

  gsap.fromTo(word, { scaleY: 1, skewX: 0, rotationX: 0 }, {
    // v4: 1.25 zamiast 1.45, żeby nazwa nie najeżdżała na etykietę (zapas w components.css)
    scaleY: 1.25, skewX: -10, rotationX: 18,
    transformPerspective: 900, transformOrigin: '50% 100%', ease: 'none',
    scrollTrigger: { trigger: section, start: 'top 80%', end: 'max', scrub: 0.6 },
  });

  let armedAt = 0;
  const check = () => {
    const atEnd = window.scrollY >= ScrollTrigger.maxScroll(window) - 2;
    if (atEnd && !armedAt) armedAt = performance.now();
    if (!atEnd) armedAt = 0;
    section.classList.toggle('is-armed', !!armedAt);
  };
  window.addEventListener('scroll', check, { passive: true });
  // jeszcze jeden ruch kółkiem w dół po dojechaniu do końca (z krótką zwłoką, żeby nie zadziałała bezwładność)
  window.addEventListener('wheel', (e) => {
    if (e.deltaY > 0 && armedAt && performance.now() - armedAt > 450) navigateTo(link.href);
  }, { passive: true });
}
