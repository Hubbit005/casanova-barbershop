// Lista usług z okrągłym zdjęciem przy kursorze (README 4.4.3, tylko /uslugi/).
// Mysz: zdjęcie aktywnego wiersza podąża za kursorem z małym opóźnieniem.
// Klawiatura: zdjęcie staje przy wierszu z fokusem.
// Dotyk (bez hovera): zdjęcie stoi nad listą i zmienia się z wierszem na środku ekranu.
import { gsap, reducedMotion } from './motion.js';

export function initHoverMedia() {
  document.querySelectorAll('[data-hover-media]').forEach((root) => {
    const media = root.querySelector('[data-hover-media-el]');
    if (!media) return;
    const items = [...media.querySelectorAll('[data-key]')];
    const rows = [...root.querySelectorAll('[data-media]')];
    const show = (key) => {
      items.forEach((i) => i.classList.toggle('is-on', i.dataset.key === key));
      rows.forEach((r) => r.classList.toggle('is-active', r.dataset.media === key));
    };

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) {
      media.classList.add('is-static', 'is-visible');
      show(rows[0]?.dataset.media);
      if (!('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) show(e.target.dataset.media);
      }, { rootMargin: '-45% 0px -45% 0px' });
      rows.forEach((r) => io.observe(r));
      return;
    }

    const lag = reducedMotion() ? 0.001 : 0.65;
    const xTo = gsap.quickTo(media, 'x', { duration: lag, ease: 'power3.out' });
    const yTo = gsap.quickTo(media, 'y', { duration: lag, ease: 'power3.out' });
    let visible = false;
    const place = (x, y, instant) => {
      if (instant || !visible) { gsap.set(media, { x, y }); xTo(x, x); yTo(y, y); }
      else { xTo(x); yTo(y); }
    };
    const local = (cx, cy) => {
      const r = root.getBoundingClientRect();
      return [cx - r.left, cy - r.top];
    };

    root.addEventListener('pointermove', (e) => {
      const [x, y] = local(e.clientX, e.clientY);
      place(x, y);
    });
    rows.forEach((row) => {
      row.addEventListener('pointerenter', (e) => {
        const [x, y] = local(e.clientX, e.clientY);
        place(x, y);
        show(row.dataset.media);
        media.classList.add('is-visible');
        visible = true;
      });
      row.addEventListener('focus', () => {
        const rr = row.getBoundingClientRect();
        const [x, y] = local(rr.left + rr.width * 0.62, rr.top + rr.height / 2);
        place(x, y, true);
        show(row.dataset.media);
        media.classList.add('is-visible');
        visible = true;
      });
      row.addEventListener('blur', () => {
        media.classList.remove('is-visible');
        rows.forEach((r) => r.classList.remove('is-active'));
        visible = false;
      });
    });
    // kilka list (grupy cennika): zdjęcie znika dopiero po opuszczeniu całego cennika
    root.addEventListener('pointerleave', () => {
      media.classList.remove('is-visible');
      rows.forEach((r) => r.classList.remove('is-active'));
      visible = false;
    });
  });
}
