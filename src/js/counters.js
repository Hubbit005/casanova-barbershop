// Liczniki „5,0” i „8 000”: odliczają się raz, przy wejściu w ekran.
// W HTML jest od razu wartość końcowa (bez JS i przy ograniczonym ruchu widać właściwą liczbę).
import { gsap, ScrollTrigger, reducedMotion } from './motion.js';

const fmt = (v, decimals) => {
  const s = v.toLocaleString('pl-PL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: true });
  return s.replace(/ | /g, ' '); // twarda spacja jako separator tysięcy
};

export function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length || reducedMotion()) return;
  els.forEach((el) => {
    const to = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    // stała szerokość w trakcie liczenia (cyfry tabelaryczne + zapas na końcową wartość)
    el.style.fontVariantNumeric = 'tabular-nums';
    el.style.display = 'inline-block';
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    const state = { v: 0 };
    el.textContent = fmt(0, decimals);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 94%',
      once: true,
      onEnter: () => gsap.to(state, {
        v: to, duration: to > 100 ? 2.2 : 1.6, ease: 'power2.out',
        onUpdate: () => { el.textContent = fmt(decimals ? state.v : Math.round(state.v / 10) * 10, decimals); },
        onComplete: () => { el.textContent = fmt(to, decimals); },
      }),
    });
  });
}
