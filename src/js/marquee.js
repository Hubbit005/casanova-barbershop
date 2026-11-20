// Paski opinii (README v3, sekcja 2.6): dwa rzędy bez końca, OBA jadą w lewo, każdy w innym tempie
// (data-seconds: czas przejazdu jednej frazy). Przy przewijaniu każdy przyspiesza z inną siłą
// (data-boost) i z innym opóźnieniem (data-lag: jak szybko dogania prędkość przewijania), potem wraca
// do swojego tempa. Rzędy nie są zsynchronizowane. Poza ekranem pauzują (data-loop),
// przy prefers-reduced-motion stoją.
import { gsap, reducedMotion, getLenis } from './motion.js';

export function initMarquee() {
  document.querySelectorAll('[data-marquee]').forEach((root) => {
    const rows = [...root.querySelectorAll('.marquee__row')];
    if (reducedMotion()) {
      rows[1]?.querySelector('.marquee__track')?.style.setProperty('transform', 'translateX(-30%)');
      return;
    }

    let items = [];
    // Tor = dwie identyczne połowy, każda szersza niż ekran: przesunięcie o 50% daje pętlę bez szwu.
    const build = () => {
      items.forEach((it) => it.tween.kill());
      items = rows.map((row, i) => {
        const track = row.querySelector('.marquee__track');
        const proto = track.firstElementChild;
        track.replaceChildren(proto);
        const w = proto.getBoundingClientRect().width || 1;
        const perHalf = Math.max(1, Math.ceil(window.innerWidth / w));
        for (let k = 1; k < perHalf * 2; k++) track.append(proto.cloneNode(true));
        const seconds = Number(row.dataset.seconds) || 40 + i * 15;
        const tween = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: seconds * perHalf, ease: 'none', repeat: -1 });
        // drugi rząd startuje z innej fazy
        tween.progress(i * 0.37 % 1);
        return {
          tween,
          strength: Number(row.dataset.boost) || 0.1,
          lag: Number(row.dataset.lag) || 0.1,
          boost: 0,
        };
      });
      if (!root.classList.contains('is-active')) items.forEach((it) => it.tween.pause());
    };
    (document.fonts?.ready ?? Promise.resolve()).then(build);

    let lastW = window.innerWidth;
    window.addEventListener('resize', () => {
      if (Math.abs(window.innerWidth - lastW) < 40) return;
      lastW = window.innerWidth;
      build();
    });
    root.addEventListener('loopchange', (e) => items.forEach((it) => (e.detail ? it.tween.play() : it.tween.pause())));

    let lastY = window.scrollY;
    gsap.ticker.add(() => {
      if (!items.length || items[0].tween.paused()) return;
      const lenis = getLenis();
      const y = window.scrollY;
      const v = lenis ? Math.abs(lenis.velocity) : Math.abs(y - lastY);
      lastY = y;
      for (const it of items) {
        const target = Math.min(v * it.strength, 3.2);
        // narasta z opóźnieniem właściwym dla rzędu, wygasa łagodnie
        it.boost += (target - it.boost) * (target > it.boost ? it.lag : 0.03);
        it.tween.timeScale(1 + it.boost);
      }
    });
  });
}
