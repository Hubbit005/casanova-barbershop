// Fundament ruchu wszystkich stron: Lenis (płynne przewijanie) + GSAP ScrollTrigger.
// Punkt 15 README: to samo wygaszanie wszędzie (power3.out = cubic-bezier(.215,.61,.355,1) w CSS).
// Przy prefers-reduced-motion: bez Lenisa i sekwencji, treść widoczna od razu.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 1 });

const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const mqSmall = window.matchMedia('(max-width: 767.98px)');
const mqCoarse = window.matchMedia('(hover: none), (pointer: coarse)');

export const reducedMotion = () => mqReduced.matches;
export const isSmall = () => mqSmall.matches;
export const isCoarse = () => mqCoarse.matches;
export { gsap, ScrollTrigger };

const easeOut3 = (t) => 1 - Math.pow(1 - t, 3); // power3.out

let lenis = null;
export const getLenis = () => lenis;

const navOffset = () => -(document.querySelector('[data-nav]')?.offsetHeight || 0);

// Przewinięcie do elementu lub pozycji (z Lenisem płynnie, bez niego natychmiast)
export function scrollTo(target, { offset, duration = 1.4, immediate = false, onComplete } = {}) {
  const off = offset ?? navOffset();
  if (lenis) {
    lenis.scrollTo(target, { offset: off, duration, immediate, onComplete, easing: easeOut3 });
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

  initLoops();

  // po załadowaniu fontów i obrazów przelicz pozycje wyzwalaczy
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

// Pętle (paski opinii, animacje CSS) pauzują poza ekranem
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
