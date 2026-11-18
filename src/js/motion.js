// Fundament ruchu całej strony: Lenis (płynne przewijanie) + GSAP ScrollTrigger.
// Zasady: tylko transform/opacity, spokojne tempo, lżejsza wersja na telefonie,
// przy prefers-reduced-motion brak sekwencji i płynnego scrolla, treść widoczna od razu.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const mqSmall = window.matchMedia('(max-width: 767.98px)');
const mqCoarse = window.matchMedia('(hover: none), (pointer: coarse)');

export const reducedMotion = () => mqReduced.matches;
export const isSmall = () => mqSmall.matches;
export const isCoarse = () => mqCoarse.matches;
export { gsap, ScrollTrigger };

let lenis = null;
export const getLenis = () => lenis;

const navOffset = () => -(document.querySelector('[data-nav]')?.offsetHeight || 0);

// Przewinięcie do elementu lub pozycji (z Lenisem płynnie, bez niego natychmiast)
export function scrollTo(target, { offset, duration = 1.6, immediate = false, onComplete } = {}) {
  const off = offset ?? navOffset();
  if (lenis) {
    lenis.scrollTo(target, { offset: off, duration, immediate, onComplete, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  const y = typeof target === 'number' ? target : (el ? el.getBoundingClientRect().top + window.scrollY + off : 0);
  window.scrollTo({ top: y, behavior: 'auto' });
  onComplete?.();
}

export function initMotion() {
  const root = document.documentElement;
  root.classList.toggle('reduced', reducedMotion());

  if (!reducedMotion()) {
    lenis = new Lenis({
      lerp: isCoarse() ? 0.12 : 0.085, // spokojne, „ciężkie” przewijanie
      smoothWheel: true,
      syncTouch: false, // dotyk zostaje natywny (lżej i pewniej na telefonie)
      wheelMultiplier: 0.9,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    root.classList.add('lenis-on');
  }

  // linki do kotwic na tej samej stronie: płynnie przez Lenisa
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollTo(el, { onComplete: () => el.focus?.({ preventScroll: true }) });
    history.replaceState(null, '', id);
  });

  initReveal();
  initLoops();
  initParallax();

  // po załadowaniu fontów i obrazów przelicz pozycje wyzwalaczy
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

// Wejście treści: elementy [data-reveal] wysuwają się partiami, w rytmie przewijania
function initReveal() {
  const items = gsap.utils.toArray('[data-reveal]');
  if (!items.length) return;
  if (reducedMotion()) {
    gsap.set(items, { clearProps: 'all', opacity: 1 });
    return;
  }
  const dist = isSmall() ? 22 : 40;
  gsap.set(items, { opacity: 0, y: dist });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, {
      opacity: 1, y: 0, duration: isSmall() ? 0.9 : 1.2, ease: 'power3.out',
      stagger: 0.11, overwrite: true,
    }),
  });
}

// Pętle CSS (np. tło z sześciokątów) pauzują poza ekranem
function initLoops() {
  const els = document.querySelectorAll('[data-loop]');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-active')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      e.target.classList.toggle('is-active', e.isIntersecting);
      e.target.dispatchEvent(new CustomEvent('loopchange', { detail: e.isIntersecting }));
    }
  }, { rootMargin: '80px 0px' });
  els.forEach((el) => io.observe(el));
}

// Paralaksa: [data-parallax="0.15"] przesuwa element wolniej/szybciej niż treść
function initParallax() {
  if (reducedMotion()) return;
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const k = parseFloat(el.dataset.parallax) || 0.1;
    const amount = (isSmall() ? 0.5 : 1) * k * 100;
    gsap.fromTo(el, { yPercent: amount }, {
      yPercent: -amount, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}
