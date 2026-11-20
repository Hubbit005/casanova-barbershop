// „Liczy się cały proces” (strona główna): sekcja przypięta, przy przewijaniu karty jadą poziomo w lewo,
// jasna linia nad aktywnym krokiem. Na telefonie (< 768 px) i przy reduced motion: lista pionowa (CSS).
import { gsap, reducedMotion } from './motion.js';

export function initProcess() {
  const root = document.querySelector('[data-process]');
  if (!root) return;
  const pin = root.querySelector('[data-process-pin]');
  const track = root.querySelector('[data-process-track]');
  const steps = [...track.children];
  const setActive = (i) => steps.forEach((el, k) => el.classList.toggle('is-active', k === i));
  if (reducedMotion()) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    // przesunięcie: tyle, żeby ostatnia karta stanęła przy prawym marginesie
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        pin,
        start: 'top top',
        end: () => `+=${distance() + window.innerHeight * 0.3}`,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => setActive(Math.min(steps.length - 1, Math.floor(self.progress * steps.length * 0.999))),
      },
    });
    return () => setActive(0);
  });
}
