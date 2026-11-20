// Porsche, które lewituje (O nas): przy przewijaniu auto przesuwa się lekko w poziomie (±40 px),
// a cień pod nim zostaje w miejscu, więc widać, że auto unosi się nad podłogą. Reduced motion: bez ruchu.
import { gsap, reducedMotion } from './motion.js';

export function initCar() {
  const root = document.querySelector('[data-car]');
  if (!root || reducedMotion()) return;
  const car = root.querySelector('[data-car-img]');
  gsap.fromTo(car, { x: -40, y: 6 }, {
    x: 40, y: -6, ease: 'none',
    scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
  });
}
