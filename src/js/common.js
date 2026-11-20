// Wspólny start każdej strony: płynne przewijanie, ekran ładowania, nawigacja, stopka, linki demo,
// przejścia między podstronami i wejścia treści przy przewijaniu.
// v4: style bazowe są podłączone w <head> przez <link rel="stylesheet"> (src/partials/head.html),
// a nie importem w JS, bo w `npm run dev` Vite wstrzykuje CSS z JS dopiero po skrypcie (mignięcie surowego HTML).

import { initMotion } from './motion.js';
import { initLoader, onLoaderLeave } from './loader.js';
import { initNav } from './nav.js';
import { initDemoLinks } from './toast.js';
import { initNewsletter } from './newsletter.js';
import { initTransitions } from './transitions.js';
import { initReveal } from './reveal.js';
import { initStatus } from './status.js';

export function initCommon() {
  initMotion();
  initLoader();
  initNav();
  initDemoLinks();
  initNewsletter();
  initStatus();
  // kolejność: przejście ustawia opóźnienie wejść, potem wejścia treści (gdy loader odjeżdża)
  initTransitions();
  onLoaderLeave(initReveal);
}
