// Przejścia między podstronami (README, sekcja 5, punkty 1, 3 i 10).
// 1. View Transitions między dokumentami (@view-transition w transitions.css): stara strona jedzie w górę
//    i znika, nowa wysuwa się od dołu. Tam, gdzie przeglądarka tego nie umie: GSAP — animacja wyjścia,
//    potem location.href, a na nowej stronie animacja wejścia (flaga w sessionStorage, klasa .is-entering).
//    Tytuł strony wjeżdża ostatni: przechylony w 3D (rotateX 55°, oś na dole) prostuje się na miejscu,
//    po nim po kolei linia, podtytuł i zdjęcie (opóźnienie przekazywane do reveal.js).
// 3. „Dalej” to zwykły link, więc działa tym samym przejściem.
// 10. Przy dojeżdżaniu do końca strony napis „Dalej” rozciąga się i pochyla w perspektywie;
//    na samym końcu jeszcze jeden ruch kółkiem przenosi na następną stronę. Na telefonie tylko klik.
import { gsap, ScrollTrigger, reducedMotion, isSmall, isCoarse } from './motion.js';
import { setEnterDelay } from './reveal.js';

const FLAG = 'cv-enter';
const supportsCrossDocVT = () => 'CSSViewTransitionRule' in window;
let leaving = false;

const pageParts = () => [...document.querySelectorAll('body > main, body > .dalej, body > .footer')];

export function navigateTo(href) {
  if (leaving) return;
  leaving = true;
  if (reducedMotion() || supportsCrossDocVT()) { location.href = href; return; }
  try { sessionStorage.setItem(FLAG, '1'); } catch { /* prywatny tryb: wejście bez animacji */ }
  const nav = document.querySelector('[data-nav]');
  gsap.to(pageParts(), {
    y: () => -window.innerHeight * 0.14, autoAlpha: 0, duration: 0.6, ease: 'power3.in',
    onComplete: () => { location.href = href; },
  });
  if (nav) gsap.to(nav, { autoAlpha: 0, duration: 0.4, ease: 'power3.in' });
}

export function initTransitions() {
  const root = document.documentElement;
  const fallbackIn = root.classList.contains('is-entering');
  const title = document.querySelector('[data-page-title]');
  const lines = title ? [...title.querySelectorAll('.mega__line')] : [];

  bindLinks();
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    // powrót z pamięci podręcznej (bfcache): strona w stanie sprzed wyjścia
    leaving = false;
    gsap.set([...pageParts(), document.querySelector('[data-nav]')], { clearProps: 'transform,opacity,visibility' });
  });

  if (reducedMotion()) {
    root.classList.remove('is-entering', 'cv-title-wait');
    return;
  }

  const light = isSmall();
  if (lines.length) {
    gsap.set(lines, light
      ? { autoAlpha: 0, y: 40 }
      : { autoAlpha: 0, rotationX: 55, yPercent: 35, transformPerspective: 1000, transformOrigin: '50% 100%' });
  }
  root.classList.remove('cv-title-wait');

  // przybliżenie: przejście View Transitions było, jeśli przyszliśmy z tej samej witryny
  let sameOrigin = false;
  try { sameOrigin = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch { /* brak */ }
  const guessVT = supportsCrossDocVT() && sameOrigin;
  const baseFor = (vt) => (vt ? 0.6 : fallbackIn ? 0.4 : 0.15);
  setEnterDelay(baseFor(guessVT) + (lines.length ? 0.55 : 0));

  // pagereveal (zapisany w <head>, src/partials/head.html) jest już znany w pierwszej klatce
  requestAnimationFrame(() => {
    const vt = root.classList.contains('vt-in') || guessVT;
    const tl = gsap.timeline();
    if (fallbackIn) {
      const parts = pageParts();
      root.classList.remove('is-entering');
      tl.fromTo(parts, { y: () => window.innerHeight * 0.3, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, clearProps: 'transform' }, 0);
    }
    if (lines.length) {
      tl.to(lines, { autoAlpha: 1, rotationX: 0, yPercent: 0, y: 0, duration: 1.2, stagger: 0.1 }, baseFor(vt));
    }
  });

  initDalejScroll();
}

// Kliknięcia w linki do innych podstron: tam, gdzie nie ma View Transitions, animacja wyjścia GSAP
function bindLinks() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    if (a.hasAttribute('data-booksy') || a.hasAttribute('data-todo-link')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return; // kotwice na tej samej stronie
    if (reducedMotion() || supportsCrossDocVT()) return; // przeglądarka zrobi to sama (albo bez ruchu)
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
