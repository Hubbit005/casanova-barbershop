// Podstrona perfum: scena 3D + sekwencja + wybór flakonu + opisy detali. Ładowane leniwie.
import { gsap, ScrollTrigger, isSmall, isCoarse } from '../motion.js';
import { PERFUMES } from '../perfumes-data.js';
import { createPerfumeScene } from './scene.js';
import { createSequence } from './sequence.js';

export function startPerfumeApp() {
  const canvas = document.querySelector('[data-pcanvas]');
  const stage = document.querySelector('[data-pstage]');
  if (!canvas) return null;
  const small = isSmall();
  const lite = small || isCoarse() || (navigator.hardwareConcurrency || 8) <= 4;

  let sc;
  try {
    sc = createPerfumeScene(canvas, PERFUMES, { lite });
  } catch (e) {
    console.warn('WebGL niedostępny, zostaje statyczny kadr.', e);
    return null;
  }
  const seq = createSequence(sc, { small });
  const n = PERFUMES.length;

  // ----- przyciski nad flakonami (prawdziwe <button>: klawiatura, czytnik ekranu, dotyk) -----
  const picker = document.querySelector('[data-picker]');
  const picks = [...document.querySelectorAll('[data-pick]')];
  const hover = (i, on) => gsap.to(sc.state.bottles[i], { hover: on ? 1 : 0, duration: on ? 0.45 : 0.7, ease: 'power2.out', overwrite: 'auto' });
  picks.forEach((b) => {
    const i = Number(b.dataset.pick);
    b.addEventListener('pointerenter', () => hover(i, true));
    b.addEventListener('pointerleave', () => hover(i, false));
    b.addEventListener('focus', () => hover(i, true));
    b.addEventListener('blur', () => hover(i, false));
    b.addEventListener('click', () => {
      hover(i, false);
      seq.goTo(i, { focus: document.getElementById(`ch${i + 1}-title`) });
    });
  });
  // klik bezpośrednio w model (np. poza obszarem przycisku) też wybiera flakon
  canvas.addEventListener('click', (e) => {
    if (seq.current() !== -1) return;
    const i = sc.pick(e.clientX, e.clientY);
    if (i >= 0) seq.goTo(i, { focus: document.getElementById(`ch${i + 1}-title`) });
  });
  picker?.classList.add('is-3d');

  // ----- opisy detali przyczepione do modelu (tylko komputer) -----
  const callouts = small ? [] : [...document.querySelectorAll('[data-callout]')];
  const callWeight = { v: 0, i: 0 };
  if (callouts.length) {
    document.querySelectorAll('[data-panel="bottle"]').forEach((panel) => {
      const i = Number(panel.closest('[data-chapter]').dataset.chapter);
      ScrollTrigger.create({
        trigger: panel, start: 'top 75%', end: 'bottom 25%',
        onUpdate: (self) => {
          const p = self.progress;
          callWeight.i = i;
          callWeight.v = Math.min(1, Math.max(0, Math.min((p - 0.18) / 0.2, (0.82 - p) / 0.2)));
        },
        onLeave: () => { callWeight.v = 0; }, onLeaveBack: () => { callWeight.v = 0; },
      });
    });
  }

  // ----- co klatkę: pozycje przycisków i opisów (po sekwencji, przed renderem) -----
  const tick = () => {
    const y = window.scrollY, vh = window.innerHeight;
    // przyciski: tylko w widoku kolekcji
    const introOn = y < vh * 0.45 && !seq.busy;
    picker?.classList.toggle('is-hidden', !introOn);
    if (introOn) {
      sc.items.forEach((it, i) => {
        const top = sc.projectPoint(it.group.position.x, 2.15, 0);
        const bottom = sc.projectPoint(it.group.position.x, -0.35, 0.6);
        const half = Math.abs(sc.projectPoint(it.group.position.x + 0.75, 0, 0).x - top.x);
        const el = picks[i];
        el.style.transform = `translate3d(${top.x - half}px, ${top.y}px, 0)`;
        el.style.width = `${half * 2}px`;
        el.style.height = `${Math.max(60, bottom.y - top.y)}px`;
      });
    }
    // opisy detali
    if (callouts.length) {
      const it = sc.items[callWeight.i];
      callouts.forEach((el) => {
        const a = it.bottle.anchors[el.dataset.callout];
        const p = sc.project(a);
        const center = sc.project(it.bottle.body);
        const left = p.x < center.x;
        el.classList.toggle('is-left', left);
        el.style.opacity = callWeight.v;
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(${left ? '-100%' : '0'}, -50%)`;
      });
    }
  };
  sc.onUpdated = tick;

  // ----- przełącznik zapachów -----
  const pnav = document.querySelector('[data-pnav]');
  const navBtns = [...document.querySelectorAll('[data-go]')];
  navBtns.forEach((b) => b.addEventListener('click', () => {
    const g = Number(b.dataset.go);
    const focus = g < 0 ? document.getElementById('pintro-title') : g >= n ? document.getElementById('signup-title') : document.getElementById(`ch${g + 1}-title`);
    seq.goTo(g, { focus });
  }));
  ScrollTrigger.create({
    start: () => window.innerHeight * 0.5, end: 'max',
    onToggle: (self) => pnav?.classList.toggle('is-on', self.isActive),
    onUpdate: () => {
      const c = seq.current();
      navBtns.forEach((b) => b.toggleAttribute('aria-current', Number(b.dataset.go) === c));
    },
  });
  // przyciski „Zapisz się na premierę” w rozdziałach: przelot do formularza
  document.querySelectorAll('[data-signup]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const r = document.querySelector(`input[name="perfume"][value="${a.dataset.signup}"]`);
    if (r) r.checked = true;
    seq.goTo(n, { focus: document.getElementById('signup-title') });
  }));

  // ----- renderowanie tylko wtedy, gdy scena jest widoczna -----
  const footer = document.querySelector('.footer');
  let footerOn = false;
  const sync = () => { if (document.hidden || footerOn) sc.stop(); else sc.start(); };
  new IntersectionObserver(([e]) => { footerOn = e.intersectionRatio > 0.6; sync(); }, { threshold: [0, 0.6, 1] }).observe(footer);
  document.addEventListener('visibilitychange', sync);
  sc.start();
  requestAnimationFrame(() => stage?.classList.add('is-ready'));
  return { sc, seq };
}
