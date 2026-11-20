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

  const mm = gsap.matchMedia();
  mm.add({ small: '(max-width: 767.98px)', large: '(min-width: 768px)' }, (ctx) => {
    const { small } = ctx.conditions;
    // punkt zbiegu: środek przejścia między fotelami (tam „jedzie” kamera)
    gsap.set([bg, title], { transformOrigin: '50% 56%' });

    // v3: bez przypinania. Ruch kamery trwa, gdy hero wyjeżdża z ekranu (od „top top” do „bottom top”),
    // a scena jedzie wolniej niż strona (y w dół), więc kamera „wjeżdża” w salon, a następna sekcja
    // jest widoczna od razu (naprawa pustego pasa z v2, zob. src/styles/hero.css).
    const stage = hero.querySelector('[data-hero-stage]');
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: small ? 0.4 : 0.8,
        invalidateOnRefresh: true,
      },
    })
      .to([content, cue], { autoAlpha: 0, y: -30, duration: 0.25 }, 0)
      .to(stage, { y: () => pin.offsetHeight * 0.45, duration: 1 }, 0)
      .to(bg, { scale: small ? 1.18 : 1.28, duration: 1, ease: 'power1.in' }, 0)
      .to(title, { scale: small ? 1.15 : 1.3, yPercent: -10, duration: 1, ease: 'power1.in' }, 0)
      .to(title, { autoAlpha: 0, duration: 0.35 }, 0.55)
      .to(chair, { scale: small ? 1.5 : 1.9, yPercent: 55, duration: 0.9, ease: 'power2.in' }, 0)
      .fromTo(fade, { opacity: 0 }, { opacity: 0.6, duration: 0.6 }, 0.4);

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
