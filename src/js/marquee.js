// Paski opinii (punkt 6 README): dwa rzędy bez końca, górny w lewo, dolny w prawo.
// Jedna fraza przejeżdża w ok. 40 s [Z]. Przy szybkim przewijaniu strony paski lekko przyspieszają.
// Poza ekranem pauzują (data-loop), przy prefers-reduced-motion stoją.
import { gsap, reducedMotion, getLenis } from './motion.js';

const PHRASE_SECONDS = 40;

export function initMarquee() {
  document.querySelectorAll('[data-marquee]').forEach((root) => {
    const rows = [...root.querySelectorAll('.marquee__row')];
    if (reducedMotion()) {
      // dolny rząd przesunięty, żeby rzędy nie wyglądały identycznie
      rows[1]?.querySelector('.marquee__track')?.style.setProperty('transform', 'translateX(-30%)');
      return;
    }

    const tweens = [];
    // Tor = dwie identyczne połowy, każda szersza niż ekran: przesunięcie o 50% daje pętlę bez szwu.
    // W lewo: xPercent 0 → -50, w prawo: -50 → 0.
    const build = () => {
      tweens.splice(0).forEach((t) => t.kill());
      for (const row of rows) {
        const track = row.querySelector('.marquee__track');
        const proto = track.firstElementChild;
        track.replaceChildren(proto);
        const w = proto.getBoundingClientRect().width || 1;
        const perHalf = Math.max(1, Math.ceil(window.innerWidth / w));
        for (let i = 1; i < perHalf * 2; i++) track.append(proto.cloneNode(true));
        const left = (Number(row.dataset.dir) || -1) < 0;
        tweens.push(gsap.fromTo(track,
          { xPercent: left ? 0 : -50 },
          { xPercent: left ? -50 : 0, duration: PHRASE_SECONDS * perHalf, ease: 'none', repeat: -1 }));
      }
      if (!root.classList.contains('is-active')) tweens.forEach((t) => t.pause());
    };
    (document.fonts?.ready ?? Promise.resolve()).then(build);

    let lastW = window.innerWidth;
    window.addEventListener('resize', () => {
      if (Math.abs(window.innerWidth - lastW) < 40) return;
      lastW = window.innerWidth;
      build();
    });
    root.addEventListener('loopchange', (e) => tweens.forEach((t) => (e.detail ? t.play() : t.pause())));

    // przyspieszenie od prędkości przewijania: szybko rośnie, łagodnie wygasa
    let lastY = window.scrollY;
    let boost = 0;
    gsap.ticker.add(() => {
      if (!tweens.length || tweens[0].paused()) return;
      const lenis = getLenis();
      const y = window.scrollY;
      const v = lenis ? Math.abs(lenis.velocity) : Math.abs(y - lastY);
      lastY = y;
      const target = Math.min(v * 0.12, 3);
      boost += (target - boost) * (target > boost ? 0.2 : 0.04);
      for (const t of tweens) t.timeScale(1 + boost);
    });
  });
}
