// Ekran ładowania (v4, docs/projekt-v4/PROMPT.md, punkt 3).
// Znacznik: src/partials/loader.html (pierwszy element <body>), style inline w <head>: src/styles/loader.css.
// - Postęp: fonty (document.fonts.ready) i zdjęcia nad zgięciem. Minimum 0,6 s, maksimum 3 s od startu strony.
// - Koniec: linia dochodzi do 100%, ekran odjeżdża w górę (0,8 s, power3.inOut); w tej chwili ruszają
//   wejścia strony (onLoaderLeave: tytuł strony, wejścia treści).
// - Przejście na inną podstronę: kurtyna zjeżdża z góry (0,5 s), potem location.href (curtainTo).
// - Powrót z bfcache (pageshow z persisted): loader ukryty od razu.
// - prefers-reduced-motion: słup stoi (CSS), zamiast ruchu krótkie przenikanie 0,2 s.
import { gsap, reducedMotion, getLenis } from './motion.js';

const MIN = 0.6;
const MAX = 3;
let el = null;
let bar = null;
let left = false;
const waiters = [];

// wywołuje cb, gdy loader zaczyna odjeżdżać (od razu, jeśli już go nie ma)
export function onLoaderLeave(cb) {
  if (left) cb(); else waiters.push(cb);
}

function release() {
  if (left) return;
  left = true;
  getLenis()?.start();
  waiters.splice(0).forEach((cb) => cb());
}

const inView = (img) => {
  const r = img.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
};
const imgReady = (img) => (img.complete ? Promise.resolve() : new Promise((res) => {
  img.addEventListener('load', res, { once: true });
  img.addEventListener('error', res, { once: true });
}));
const wait = (s) => new Promise((res) => setTimeout(res, Math.max(0, s) * 1000));
const elapsed = () => performance.now() / 1000; // od początku nawigacji

export function initLoader() {
  el = document.querySelector('[data-loader]');
  if (!el) { release(); return; }
  el.classList.add('is-ready'); // JS przejął sterowanie: bez awaryjnego znikania z CSS
  bar = el.querySelector('[data-loader-bar]');
  getLenis()?.stop();

  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    // powrót z pamięci podręcznej: strona gotowa, kurtyna z wyjścia ma zniknąć od razu
    gsap.killTweensOf([el, bar]);
    gsap.set(el, { autoAlpha: 0, yPercent: 0 });
    release();
  });

  const tasks = [document.fonts ? document.fonts.ready : Promise.resolve(), ...[...document.images].filter(inView).map(imgReady)];
  let done = 0;
  const step = () => {
    done += 1;
    gsap.to(bar, { scaleX: done / tasks.length, duration: 0.4, ease: 'power2.out', overwrite: true });
  };
  const all = Promise.all(tasks.map((t) => Promise.resolve(t).then(step, step)));

  Promise.race([all, wait(MAX - elapsed())])
    .then(() => wait(MIN - elapsed()))
    .then(finish);
}

function finish() {
  const tl = gsap.timeline();
  tl.to(bar, { scaleX: 1, duration: 0.3, ease: 'power2.out', overwrite: true });
  if (reducedMotion()) {
    tl.call(release).to(el, { autoAlpha: 0, duration: 0.2, ease: 'none' });
  } else {
    tl.call(release).to(el, { yPercent: -100, duration: 0.8, ease: 'power3.inOut' })
      .set(el, { autoAlpha: 0, yPercent: 0 });
  }
}

// Kurtyna przy przejściu na inną podstronę; nowa strona startuje z zakrytym loaderem.
export function curtainTo(href) {
  const go = () => { location.href = href; };
  if (!el) { go(); return; }
  gsap.killTweensOf([el, bar]);
  gsap.set(bar, { scaleX: 0 });
  if (reducedMotion()) {
    gsap.fromTo(el, { autoAlpha: 0, yPercent: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none', onComplete: go });
  } else {
    gsap.fromTo(el, { autoAlpha: 1, yPercent: -100 }, { yPercent: 0, duration: 0.5, ease: 'power3.inOut', onComplete: go });
  }
}
