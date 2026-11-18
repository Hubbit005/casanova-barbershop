// Podstrona perfum: jeden przypięty film sterowany przewijaniem (silnik scroll-craft, tryb worldflight).
// Odcinki (data-leg): intro, a1 b1 r1, a2 b2 r2, a3 b3 r3, outro. Okna tekstu są zapisane względem
// odcinków (data-win="b1:0.1 b1:0.36") i przeliczane tu na ułamki całego toru przed uruchomieniem
// silnika, więc zmiana wagi odcinka nie rozjeżdża tekstu z filmem.
import '../../vendor/scrollcraft/scrollcraft.js';
import { gsap, reducedMotion, scrollTo, getLenis } from '../motion.js';

const LEGS_OF = (i) => [`a${i + 1}`, `b${i + 1}`, `r${i + 1}`];

export function initFlight() {
  const root = document.querySelector('[data-flight]');
  if (!root || !window.ScrollCraft) return;

  // ----- geometria toru: początek i długość każdego odcinka w wysokościach ekranu -----
  const legs = {};
  let total = 0;
  root.querySelectorAll('[data-sc-segment]').forEach((el) => {
    const w = parseFloat(el.dataset.scW) || 1.3;
    legs[el.dataset.leg] = { c0: total, w };
    total += w;
  });
  const at = (spec) => {
    const [id, f] = spec.split(':');
    const L = legs[id];
    return L ? L.c0 + L.w * parseFloat(f) : 0;
  };

  // ----- okna tekstu: odcinek:ułamek → ułamek całego toru -----
  root.querySelectorAll('[data-win]').forEach((el) => {
    const [from, to] = el.dataset.win.trim().split(/\s+/).map(at);
    const span = Math.max(to - from, 0.01);
    // plateau: wejście i wyjście po ok. 0,35 wysokości ekranu, niezależnie od długości okna
    const rIn = el.dataset.rin != null ? parseFloat(el.dataset.rin) : Math.min(0.4, 0.35 / span);
    const rOut = el.dataset.rout != null ? parseFloat(el.dataset.rout) : Math.min(0.4, 0.35 / span);
    el.setAttribute('data-sc-window', `${(from / total).toFixed(4)} ${(to / total).toFixed(4)} ${rIn.toFixed(3)} ${rOut.toFixed(3)}`);
  });

  const api = window.ScrollCraft.mount(document);
  // Silnik mierzy tor przy starcie; jeden resize po wczytaniu i po fontach wyrównuje pomiar.
  const relayout = () => dispatchEvent(new Event('resize'));
  addEventListener('load', relayout, { once: true });
  document.fonts?.ready.then(relayout);

  // ----- szybkie przejście do flakonu: przyciemnienie, skok, rozjaśnienie -----
  const fade = document.createElement('div');
  fade.className = 'pfade';
  fade.setAttribute('aria-hidden', 'true');
  document.body.append(fade);
  const topOf = () => root.getBoundingClientRect().top + window.scrollY;
  // moment, w którym flakon już wisi przed widzem i zaczyna się obrót (nuty na ekranie)
  const targetT = (g) => (g < 0 ? 0 : g >= 3 ? at('outro:0.7') : at(`b${g + 1}:0.14`));
  const focusOf = (g) => document.getElementById(g < 0 ? 'pintro-title' : g >= 3 ? 'signup-title' : `f${g + 1}-title`);
  let busy = false;
  function goTo(g) {
    const y = Math.round(topOf() + targetT(g) * window.innerHeight);
    const done = () => focusOf(g)?.focus({ preventScroll: true });
    if (reducedMotion()) { scrollTo(y, { immediate: true, offset: 0 }); done(); return; }
    if (busy) return;
    busy = true;
    gsap.timeline()
      .to(fade, { opacity: 1, duration: 0.32, ease: 'power2.in' })
      .add(() => { getLenis()?.start(); scrollTo(y, { immediate: true, offset: 0 }); })
      .to(fade, { opacity: 0, duration: 0.6, ease: 'power1.out', delay: 0.25, onComplete: () => { busy = false; done(); } });
  }

  root.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.pick))));
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.go))));
  root.querySelectorAll('[data-signup]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const r = document.querySelector(`input[name="perfume"][value="${a.dataset.signup}"]`);
    if (r) r.checked = true;
    goTo(3);
  }));

  // ----- przełącznik zapachów: widoczny po wstępie, zaznacza bieżący flakon -----
  const pnav = document.querySelector('[data-pnav]');
  const navBtns = [...document.querySelectorAll('[data-go]')];
  const current = (t) => {
    if (t >= at('outro:0')) return 3;
    for (let i = 2; i >= 0; i--) if (t >= legs[LEGS_OF(i)[0]].c0) return i;
    return -1;
  };
  const sync = () => {
    const t = (window.scrollY - topOf()) / window.innerHeight;
    pnav?.classList.toggle('is-on', t > 0.45);
    const c = current(t);
    navBtns.forEach((b) => b.toggleAttribute('aria-current', Number(b.dataset.go) === c));
  };
  addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
  return api;
}
