// Hero: wjazd kamery w salon przy przewijaniu (warstwy z różną prędkością) + paralaksa kursora.
// Warstwy: tło (daleko), napis (środek), fotel (blisko). Każda warstwa ma dwa poziomy:
// .hero__layer (paralaksa kursora) i .hero__move (sekwencja przewijania), żeby się nie gryzły.
import { gsap, ScrollTrigger, reducedMotion, isSmall, isCoarse } from './motion.js';

export function initHero() {
  const hero = document.querySelector('[data-hero]');
  if (!hero || reducedMotion()) return;

  const pin = hero.querySelector('[data-hero-pin]');
  const bg = hero.querySelector('[data-hero-bg]');
  const title = hero.querySelector('[data-hero-title]');
  const chair = hero.querySelector('[data-hero-chair]');
  const content = hero.querySelector('[data-hero-content]');
  const cue = hero.querySelector('[data-hero-scroll]');
  const fade = hero.querySelector('[data-hero-fade]');
  const nav = document.querySelector('[data-nav]');

  const mm = gsap.matchMedia();
  mm.add({ small: '(max-width: 767.98px)', large: '(min-width: 768px)' }, (ctx) => {
    const { small } = ctx.conditions;
    // punkt zbiegu: środek przejścia między fotelami (tam „jedzie” kamera)
    gsap.set([bg, title], { transformOrigin: '50% 56%' });

    // długości z CSS (--hero-push, --hero-over): wjazd kamery, potem nakładanie sekcji Doświadczenie
    const css = getComputedStyle(document.documentElement);
    const px = (v) => { const el = document.createElement('div'); el.style.height = v; document.body.append(el); const h = el.offsetHeight; el.remove(); return h; };
    const push = px(css.getPropertyValue('--hero-push'));
    const over = px(css.getPropertyValue('--hero-over'));
    const split = push / (push + over); // część osi czasu przypadająca na wjazd kamery

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom bottom',
        pin: pin,
        pinSpacing: false,
        scrub: small ? 0.6 : 1,
        invalidateOnRefresh: true,
        // pasek nawigacji dostaje tło, gdy na scenę wjeżdża jasna sekcja (czytelne linki)
        onUpdate: (self) => nav?.classList.toggle('is-solid-forced', self.progress > split * 0.92),
      },
    });
    const P = split; // czas wjazdu kamery na osi 0..1
    // treść pod napisem znika jako pierwsza
    tl.to([content, cue], { autoAlpha: 0, y: -30, duration: P * 0.2 }, 0)
      // kamera jedzie w głąb: tło rośnie najwolniej, fotel najszybciej i zjeżdża w dół (mijamy go)
      .to(bg, { scale: small ? 1.35 : 1.6, duration: P, ease: 'power1.inOut' }, 0)
      .to(title, { scale: small ? 1.3 : 1.55, yPercent: -14, duration: P, ease: 'power1.in' }, 0)
      .to(title, { autoAlpha: 0, duration: P * 0.3 }, P * 0.62)
      .to(chair, { scale: small ? 1.8 : 2.3, yPercent: 70, duration: P * 0.85, ease: 'power2.in' }, 0)
      // druga część: kamera dojeżdża wolniej, scena ciemnieje pod wjeżdżającą sekcją
      .to(bg, { scale: small ? 1.45 : 1.75, duration: 1 - P }, P)
      .fromTo(fade, { opacity: 0 }, { opacity: 0.75, duration: 1 - P }, P);

    // paralaksa za kursorem: tylko komputer z myszką
    if (small || isCoarse()) return;
    gsap.set(hero.querySelector('.hero__layer--bg'), { scale: 1.02 }); // zapas na przesunięcie
    const layers = [...hero.querySelectorAll('.hero__layer')].map((el) => ({
      d: parseFloat(el.dataset.depth) || 0.5,
      x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3.out' }),
    }));
    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      for (const l of layers) { l.x(-nx * 26 * l.d); l.y(-ny * 14 * l.d); }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  });

  // obrazy ładują się po starcie: przelicz pozycje wyzwalaczy kolejnych sekcji
  hero.querySelector('.hero__bg img')?.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
