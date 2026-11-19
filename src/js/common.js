// Wspólny start każdej strony v2: style bazowe, płynne przewijanie, nawigacja, stopka, linki demo.
import '../styles/fonts.css';
import '../styles/base.css';
import '../styles/nav.css';
import '../styles/components.css';
import '../styles/footer.css';

import { initMotion } from './motion.js';
import { initNav } from './nav.js';
import { initDemoLinks } from './toast.js';
import { initNewsletter } from './newsletter.js';

export function initCommon() {
  initMotion();
  initNav();
  initDemoLinks();
  initNewsletter();
}
