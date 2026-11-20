// Karuzela salonów (punkt 5 README): natywny poziomy scroll ze scroll-snap
// (palec, trackpad, przewijanie w bok, strzałki klawiatury po fokusie) + przeciąganie myszą z bezwładnością.
import { reducedMotion } from './motion.js';

export function initCarousel() {
  document.querySelectorAll('[data-carousel]').forEach((vp) => {
    const slides = [...vp.querySelectorAll('.car__slide')];
    if (!slides.length) return;

    // start: slajd z data-start (albo środkowy) na środku, sąsiednie wystają z boków
    const center = (slide, behavior = 'auto') => {
      const left = slide.offsetLeft + slide.offsetWidth / 2 - vp.clientWidth / 2;
      vp.scrollTo({ left, behavior });
    };
    const start = vp.querySelector('[data-start]') || slides[Math.floor(slides.length / 2)];
    center(start);
    window.addEventListener('load', () => center(start), { once: true });

    // bieżący slajd (lekkie przybliżenie pozostałych w CSS)
    const mark = () => {
      const mid = vp.scrollLeft + vp.clientWidth / 2;
      let best = slides[0], dist = Infinity;
      for (const s of slides) {
        const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (d < dist) { dist = d; best = s; }
      }
      slides.forEach((s) => s.classList.toggle('is-current', s === best));
    };
    vp.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    mark();

    // przeciąganie myszą (dotyk zostaje natywny)
    let down = false, startX = 0, startLeft = 0, lastX = 0, lastT = 0, v = 0, moved = 0, raf = 0;
    vp.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      cancelAnimationFrame(raf);
      down = true; moved = 0;
      startX = lastX = e.clientX; startLeft = vp.scrollLeft; lastT = performance.now(); v = 0;
      vp.classList.add('is-dragging');
      vp.setPointerCapture(e.pointerId);
    });
    vp.addEventListener('pointermove', (e) => {
      if (!down) return;
      const now = performance.now();
      v = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
      moved = Math.max(moved, Math.abs(e.clientX - startX));
      vp.scrollLeft = startLeft - (e.clientX - startX);
    });
    const release = () => {
      if (!down) return;
      down = false;
      // bezwładność, potem dociągnięcie do najbliższego slajdu (snap wraca po zdjęciu klasy)
      let vel = reducedMotion() ? 0 : -v * 16;
      const glide = () => {
        if (Math.abs(vel) < 0.5) { vp.classList.remove('is-dragging'); return; }
        vp.scrollLeft += vel; vel *= 0.92;
        raf = requestAnimationFrame(glide);
      };
      glide();
    };
    vp.addEventListener('pointerup', release);
    vp.addEventListener('pointercancel', release);
    // po przeciągnięciu nie klikaj w to, co pod kursorem
    vp.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
}
