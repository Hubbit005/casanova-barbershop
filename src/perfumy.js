import './styles/base.css';
import './styles/nav.css';
import './styles/perfume-page.css';
import './styles/footer.css';

import { initMotion, gsap, reducedMotion } from './js/motion.js';
import { initNav } from './js/nav.js';
import { initDemoLinks } from './js/toast.js';
import { initSignupForm } from './js/perfume/form.js';
import { initPerfumePage } from './js/perfume/page.js';

initMotion();
initNav();
initDemoLinks();
initSignupForm();
initPerfumePage();

// Teksty paneli (nuty, historia, flakon, cena) wjeżdżają obok flakonu i odpływają w rytmie przewijania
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
