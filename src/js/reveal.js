// Wejścia treści przy przewijaniu (README, sekcja 5, punkty 2, 9, 11, 12, 13).
// Na telefonie punkty 9, 11 i 12 w lżejszej wersji: bez rotateX i masek, tylko przesunięcie i przezroczystość.
// Przy prefers-reduced-motion nic się nie rusza, treść jest widoczna od razu.
import { gsap, ScrollTrigger, reducedMotion, isSmall } from './motion.js';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

const START = 'top 86%';
let T0 = performance.now(); // v4: ustawiane na nowo, gdy loader odjeżdża (initReveal)
let enterDelay = 0;

// Elementy widoczne od razu po wejściu na stronę czekają, aż wjedzie tytuł strony (punkt 1).
export function setEnterDelay(s) { enterDelay = s; }
const delayNow = () => (performance.now() - T0 < 500 ? enterDelay : 0);

export function initReveal() {
  T0 = performance.now();
  if (reducedMotion()) return;
  const light = isSmall();
  titles(light);
  images(light);
  lines(light);
  rules();
  fadeUps(light);
  parallax(light);
}

// 9. Wielkie tytuły sekcji wstają z przechylenia: rotateX ok. 50° → 0°, lekki ruch w górę, origin na dole
function titles(light) {
  gsap.utils.toArray('[data-title-in]').forEach((el) => {
    const parts = el.querySelectorAll('.mega__line');
    const targets = parts.length ? parts : [el];
    const from = light
      ? { autoAlpha: 0, y: 28 }
      : { autoAlpha: 0, rotationX: 50, yPercent: 26, transformPerspective: 900, transformOrigin: '50% 100%' };
    gsap.set(targets, from);
    ScrollTrigger.create({
      trigger: el, start: START, once: true,
      onEnter: () => gsap.to(targets, {
        autoAlpha: 1, rotationX: 0, yPercent: 0, y: 0,
        duration: 1, stagger: 0.09, delay: delayNow(),
      }),
    });
  });
}

// 11. Zdjęcia odsłaniają się od dołu (clip-path + skala 1,15 → 1), potem paralaksa wewnątrz ramki
function images(light) {
  gsap.utils.toArray('[data-img]').forEach((frame) => {
    const inner = frame.querySelector('picture, img, span') || frame.firstElementChild;
    const img = frame.querySelector('img');
    if (light) {
      // ramka może mieć też paralaksę (y), więc przesuwamy tylko zawartość
      gsap.set(frame, { autoAlpha: 0 });
      if (inner) gsap.set(inner, { y: 30 });
      ScrollTrigger.create({
        trigger: frame, start: START, once: true,
        onEnter: () => {
          const d = delayNow();
          gsap.to(frame, { autoAlpha: 1, duration: 1, delay: d });
          if (inner) gsap.to(inner, { y: 0, duration: 1, delay: d });
        },
      });
      return;
    }
    gsap.set(frame, { clipPath: 'inset(100% 0% 0% 0%)' });
    if (inner) gsap.set(inner, { scale: 1.15, transformOrigin: '50% 100%' });
    ScrollTrigger.create({
      trigger: frame, start: START, once: true,
      onEnter: () => {
        const d = delayNow();
        gsap.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, delay: d, ease: 'power3.inOut' });
        if (inner) gsap.to(inner, { scale: 1, duration: 1.2, delay: d });
      },
    });
    // paralaksa wewnętrzna: zdjęcie jedzie wolniej niż ramka (ok. 13% wysokości ramki)
    if (img) {
      frame.classList.add('frame--px');
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  });
}

// 12. Tekst wchodzi linijka po linijce: każda linia w masce, wjazd od dołu o 100%, 0,06 s między liniami
function lines(light) {
  gsap.utils.toArray('[data-lines]').forEach((el) => {
    // cytaty: dzielimy akapit w środku <blockquote>
    const target = el.children.length === 1 && el.firstElementChild.tagName === 'P' ? el.firstElementChild : el;
    if (light) {
      gsap.set(target, { autoAlpha: 0, y: 22 });
      ScrollTrigger.create({
        trigger: el, start: START, once: true,
        onEnter: () => gsap.to(target, { autoAlpha: 1, y: 0, duration: 0.9, delay: delayNow() }),
      });
      return;
    }
    let played = false;
    gsap.set(target, { autoAlpha: 0 });
    SplitText.create(target, {
      type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
      onSplit(self) {
        gsap.set(target, { autoAlpha: 1 });
        if (played) return; // ponowny podział po zmianie szerokości: tekst już widoczny
        return gsap.from(self.lines, {
          yPercent: 100, duration: 0.9, stagger: 0.06,
          scrollTrigger: {
            trigger: el, start: START, once: true,
            onEnter: (st) => { played = true; st.animation?.delay(delayNow()); },
          },
        });
      },
    });
  });
}

// 13. Linie 1 px rysują się od lewej do prawej, etykiety pojawiają się chwilę po linii
function rules() {
  gsap.utils.toArray('[data-line]').forEach((line) => {
    const box = line.parentElement;
    const labels = [...box.querySelectorAll(':scope > .label, :scope > .row__head, :scope > .row__value, :scope > .salon__link, .quote__who')]
      .filter((n) => n !== line);
    gsap.set(line, { scaleX: 0, transformOrigin: '0% 50%' });
    if (labels.length) gsap.set(labels, { autoAlpha: 0, y: 8 });
    ScrollTrigger.create({
      trigger: box, start: START, once: true,
      onEnter: () => {
        const d = delayNow();
        gsap.to(line, { scaleX: 1, duration: 1.1, delay: d, ease: 'power3.inOut' });
        if (labels.length) gsap.to(labels, { autoAlpha: 1, y: 0, duration: 0.8, delay: d + 0.3, stagger: 0.06 });
      },
    });
  });
}

// Pozostałe elementy (przyciski, etykiety): krótki wjazd od dołu partiami
function fadeUps(light) {
  const items = gsap.utils.toArray('[data-reveal]');
  if (!items.length) return;
  gsap.set(items, { autoAlpha: 0, y: light ? 20 : 32 });
  ScrollTrigger.batch(items, {
    start: 'top 92%', once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, delay: delayNow(), overwrite: true }),
  });
}

// 2. Wielki tytuł i zdjęcie, które na niego nachodzi: [data-speed] > 1 jedzie szybciej niż strona, < 1 wolniej
function parallax(light) {
  gsap.utils.toArray('[data-speed]').forEach((el) => {
    const k = (parseFloat(el.dataset.speed) || 1) - 1;
    if (!k) return;
    const dist = () => -k * window.innerHeight * (light ? 0.35 : 0.7);
    gsap.fromTo(el, { y: 0 }, {
      y: dist, ease: 'none',
      scrollTrigger: { trigger: el, start: 'clamp(top bottom)', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });
}
