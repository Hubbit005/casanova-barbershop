// Wspólny start każdej strony v2: style bazowe, płynne przewijanie, nawigacja, stopka, linki demo,
// przejścia między podstronami i wejścia treści przy przewijaniu.
import '../styles/fonts.css';
import '../styles/base.css';
import '../styles/nav.css';
import '../styles/components.css';
import '../styles/footer.css';
import '../styles/transitions.css';

import { initMotion } from './motion.js';
import { initNav } from './nav.js';
import { initDemoLinks } from './toast.js';
import { initNewsletter } from './newsletter.js';
import { initTransitions } from './transitions.js';
import { initReveal } from './reveal.js';
import { initStatus } from './status.js';

export function initCommon() {
  initMotion();
  initNav();
  initDemoLinks();
  initNewsletter();
  initStatus();
  // kolejność: przejście ustawia opóźnienie wejść, potem wejścia treści
  initTransitions();
  initReveal();
}
