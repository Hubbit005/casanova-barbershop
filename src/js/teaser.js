// Zapowiedź perfum: flakony wynurzają się z ciemności, potem zapalają się światła nad nimi.
import { gsap, reducedMotion, isSmall } from './motion.js';

export function initTeaser() {
  const stage = document.querySelector('[data-teaser]');
  if (!stage || reducedMotion()) return;
  const bottles = stage.querySelectorAll('.tb__bottle');
  const beams = stage.querySelectorAll('.tb__beam');
  const plinths = stage.querySelectorAll('.tb__plinth');
  const names = stage.querySelectorAll('.tb__name');
  gsap.timeline({
    scrollTrigger: { trigger: stage, start: 'top 85%', end: isSmall() ? 'center 60%' : 'center 55%', scrub: 0.8 },
    defaults: { ease: 'power2.out' },
  })
    .from(plinths, { y: 80, autoAlpha: 0, stagger: 0.12, duration: 0.6 }, 0)
    .from(bottles, { y: 60, autoAlpha: 0, filter: 'brightness(0.15)', stagger: 0.12, duration: 0.7 }, 0.15)
    .from(beams, { autoAlpha: 0, stagger: 0.12, duration: 0.5 }, 0.55)
    .from(names, { autoAlpha: 0, y: 10, stagger: 0.1, duration: 0.4 }, 0.75);
}
