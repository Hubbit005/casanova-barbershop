// „Liczy się cały proces” (strona główna, v4): cztery karty widoczne naraz.
// Wejście (raz, „top 75%”): karty wysuwają się od dołu jedna po drugiej, po każdej jej cyfra (maska od dołu),
// tytuł i opis. Podświetlenie: na komputerze i tablecie postęp przewijania sekcji (od wejścia do wyjścia z ekranu)
// wybiera aktywną kartę 01 → 04; na telefonie aktywna jest karta przy środku ekranu.
// Wygląd stanów: klasa .is-active (CSS transition 0,5 s). Reduced motion: bez ruchu, aktywna karta 01.
import { gsap, ScrollTrigger, reducedMotion } from './motion.js';

export function initProcess() {
  const root = document.querySelector('[data-process]');
  if (!root) return;
  const steps = [...root.querySelectorAll('[data-process-step]')];
  if (!steps.length) return;
  const grid = steps[0].parentElement;
  let current = -1;
  const setActive = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((el, k) => el.classList.toggle('is-active', k === i));
  };
  setActive(0);
  if (reducedMotion()) return;

  const parts = (el) => ({
    num: el.querySelector('.proc__num'),
    rest: [el.querySelector('.proc__name'), el.querySelector('.proc__text')],
  });
  // jedna karta: wysunięcie, potem cyfra z maski, potem tytuł i opis
  const enter = (tl, el, at) => {
    const { num, rest } = parts(el);
    tl.fromTo(el, { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out' }, at)
      .fromTo(num, { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'power3.out' }, at + 0.25)
      .fromTo(rest, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, at + 0.35);
  };

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: 'top 75%', once: true } });
    steps.forEach((el, i) => enter(tl, el, i * 0.12));
    ScrollTrigger.create({
      trigger: root, start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => setActive(Math.min(steps.length - 1, Math.floor(self.progress * steps.length))),
    });
    return () => setActive(0);
  });
  mm.add('(max-width: 767.98px)', () => {
    steps.forEach((el, i) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      enter(tl, el, 0);
      ScrollTrigger.create({
        trigger: el, start: 'top center', end: 'bottom center',
        onToggle: (self) => { if (self.isActive) setActive(i); },
      });
    });
    return () => setActive(0);
  });
}
