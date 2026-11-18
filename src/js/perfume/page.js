// Podstrona perfum: scena trzech flakonów (zdjęcie), wybór zapachu, rozdziały z filmem
// sterowanym przewijaniem i szybkie przejścia między zapachami.
import { gsap, ScrollTrigger, reducedMotion, isSmall, scrollTo, getLenis } from '../motion.js';
import media from './media.json';
import { createFramePlayer } from './frames.js';

const BASE = import.meta.env.BASE_URL;
const IDS = ['n1', 'n2', 'n3'];
const pad = (i) => String(i).padStart(3, '0');

export function initPerfumePage() {
  const reduced = reducedMotion();
  const small = isSmall();
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const n = chapters.length;
  const fade = document.createElement('div');
  fade.className = 'pfade';
  fade.setAttribute('aria-hidden', 'true');
  document.body.append(fade);

  // ----- rozdziały: film (klatki) przewijany razem z panelami tekstu -----
  chapters.forEach((ch, i) => {
    const id = IDS[i];
    const canvas = ch.querySelector('[data-frames]');
    const poster = ch.querySelector('.cstage__poster img');
    const count = media[id]?.frames || 0;
    if (reduced) return;
    if (count && canvas) {
      const player = createFramePlayer(canvas, {
        count, src: (k) => `${BASE}media/${id}/${small ? 'm' : 'd'}/${pad(k)}.webp`,
      });
      // klatki zaczynają się wczytywać ekran przed rozdziałem
      ScrollTrigger.create({ trigger: ch, start: 'top 200%', once: true, onEnter: player.load });
      ScrollTrigger.create({
        trigger: ch, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => player.seek(self.progress),
        onRefresh: (self) => player.seek(self.progress),
      });
    } else if (poster) {
      // bez filmu: powolny najazd na kadr flakonu
      gsap.fromTo(poster, { scale: 1.08 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: ch, start: 'top top', end: 'bottom bottom', scrub: true },
      });
    }
  });

  // ----- szybkie przejście: przyciemnienie, skok przewinięcia, rozjaśnienie -----
  const targetOf = (g) => (g < 0 ? document.querySelector('[data-intro]') : g >= n ? document.querySelector('[data-signup-section]') : chapters[g]);
  const focusOf = (g) => (g < 0 ? document.getElementById('pintro-title') : g >= n ? document.getElementById('signup-title') : document.getElementById(`ch${g + 1}-title`));
  let busy = false;
  const jump = (g) => {
    const el = targetOf(g);
    scrollTo(el, { immediate: true, offset: 0 });
    ScrollTrigger.update();
    focusOf(g)?.focus({ preventScroll: true });
  };
  function goTo(g, { zoomFrom } = {}) {
    if (busy) return;
    if (reduced) { jump(g); return; }
    busy = true;
    getLenis()?.stop();
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    const stage = document.querySelector('[data-pscene-stage]');
    if (zoomFrom != null && stage) {
      // wybór w scenie: kamera najeżdża na wybrany flakon, reszta gaśnie
      const x = parseFloat(zoomFrom.style.getPropertyValue('--x')) || 50;
      tl.set(stage, { transformOrigin: `${x}% 42%` })
        .to(document.querySelector('[data-pscene-dim]'), { opacity: 1, duration: 0.5 }, 0)
        .to(stage, { scale: small ? 2.2 : 2.6, duration: 0.9, ease: 'power3.in' }, 0.05)
        .to(fade, { opacity: 1, duration: 0.35 }, 0.6);
    } else {
      tl.to(fade, { opacity: 1, duration: 0.3 });
    }
    tl.add(() => {
      getLenis()?.start();
      jump(g);
      if (stage) gsap.set(stage, { scale: 1 });
      gsap.set('[data-pscene-dim]', { opacity: 0 });
    })
      .to(fade, { opacity: 0, duration: 0.55, ease: 'power1.out', onComplete: () => { busy = false; } }, '+=0.05');
  }

  // ----- wybór flakonu w scenie -----
  document.querySelectorAll('[data-pick]').forEach((b) => {
    b.addEventListener('click', () => goTo(Number(b.dataset.pick), { zoomFrom: b }));
  });

  // ----- przełącznik zapachów: Kolekcja / Nº1–3 / Zapis -----
  const pnav = document.querySelector('[data-pnav]');
  const navBtns = [...document.querySelectorAll('[data-go]')];
  navBtns.forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.go))));
  const current = () => {
    const y = window.scrollY + window.innerHeight * 0.5;
    const sig = targetOf(n).getBoundingClientRect().top + window.scrollY;
    if (y >= sig) return n;
    let c = -1;
    chapters.forEach((el, i) => { if (el.getBoundingClientRect().top + window.scrollY <= y) c = i; });
    return c;
  };
  const syncNav = () => {
    pnav?.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.5);
    const c = current();
    navBtns.forEach((b) => b.toggleAttribute('aria-current', Number(b.dataset.go) === c));
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: syncNav });
  syncNav();

  // ----- „Zapisz się na premierę” w rozdziale: wybrany zapach w formularzu + przejście -----
  document.querySelectorAll('[data-signup]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const r = document.querySelector(`input[name="perfume"][value="${a.dataset.signup}"]`);
    if (r) r.checked = true;
    goTo(n);
  }));
}
