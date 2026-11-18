// Sekwencja przewijania podstrony perfum.
// Jedna oś czasu GSAP na całą stronę, w której czas = piksele przewinięcia. Klatki kluczowe
// (kamera, uniesienie i obrót flakonu, światło) są przypięte do środków paneli tekstu,
// więc flakon zawsze robi to, o czym akurat mówi tekst. Między zapachami kamera przelatuje
// nad postumentami. Kliknięcie flakonu lub przełącznika: płynny przelot „poza osią”
// (override), a potem niewidoczny skok przewinięcia do celu.
import { gsap, ScrollTrigger, getLenis, scrollTo } from '../motion.js';
import { LIFT, BOTTLE_MID } from './scene.js';

const TAU = Math.PI * 2;
const copyState = (src, dst) => {
  Object.assign(dst.cam, src.cam); Object.assign(dst.look, src.look);
  dst.fov = src.fov; dst.exposure = src.exposure;
  src.bottles.forEach((b, i) => {
    const d = dst.bottles[i]; d.lift = b.lift; d.spin = b.spin; d.tilt = b.tilt; d.light = b.light;
  });
};
const makeState = (n) => ({
  cam: { x: 0, y: 0, z: 10 }, look: { x: 0, y: 0, z: 0 }, fov: 30, exposure: 1.05,
  bottles: Array.from({ length: n }, () => ({ lift: 0, spin: 0, tilt: 0, light: 1 })),
});

export function createSequence(sc, { small }) {
  const n = sc.items.length;
  const S = sc.state;               // stan rysowany
  const scrollS = makeState(n);     // stan z osi czasu przewijania
  const over = makeState(n);        // stan przelotu po kliknięciu
  const w = { v: 0 };               // waga przelotu (0: przewijanie, 1: przelot)
  let keys = null, tl = null, st = null, busy = false;

  const panels = (i) => [...document.querySelectorAll(`[data-chapter="${i}"] [data-panel]`)];
  const centerAt = (el) => {
    const r = el.getBoundingClientRect();
    return Math.max(0, r.top + window.scrollY + r.height / 2 - window.innerHeight / 2);
  };

  // ----- klatki kluczowe -----
  function build() {
    const aspect = window.innerWidth / window.innerHeight;
    const portrait = aspect < 0.85;
    const fov = portrait ? 40 : aspect < 1.25 ? 34 : 30;
    const tanH = Math.tan((fov / 2) * Math.PI / 180);
    sc.resize();
    const L = sc.layout();
    const xs = S.bottles.map((_, i) => (i - 1) * L.spacing);

    // flakon i ustawiony w punkcie ekranu (sx, sy) w zakresie -1..1, z odległości dist
    const frameOn = (i, { dist, sx = 0, sy = 0, y = LIFT + BOTTLE_MID, elev = 0.3, spin = 0, tilt = 0, lift = 1, light = 1.4, others = 0.12 }) => {
      const hh = dist * tanH, hw = hh * aspect;
      const look = { x: xs[i] - sx * hw, y: y - sy * hh, z: 0 };
      return {
        cam: { x: look.x, y: look.y + elev, z: dist }, look, fov, exposure: 1.05,
        bottles: xs.map((_, j) => ({
          lift: j === i ? lift : 0,
          spin: j === i ? spin : j < i ? TAU : 0,
          tilt: j === i ? tilt : 0,
          light: j === i ? light : others,
        })),
      };
    };
    // widok trzech flakonów: cała trójka w kadrze, nad nią miejsce na tekst wstępu
    const overview = (k = 1) => {
      const W = 2 * L.spacing + L.plinthW + (portrait ? 0.7 : 1.6);
      const dist = Math.max((W / 2) / (tanH * aspect), portrait ? 0 : 3.5 / tanH) * k;
      const hh = dist * tanH;
      const look = { x: 0, y: (portrait ? 0.15 : 0.42) * hh - 0.35, z: 0 };
      return {
        cam: { x: 0, y: look.y + dist * 0.07, z: dist }, look, fov, exposure: 1.05,
        bottles: xs.map(() => ({ lift: 0, spin: 0, tilt: 0, light: 1 })),
      };
    };
    // przelot między zapachami: kamera wznosi się nad postumentami i opada przy kolejnym flakonie
    const fly = (a, b) => {
      const mx = (xs[a] + xs[b]) / 2;
      const f = frameOn(b, { dist: portrait ? 9 : 7.5, sx: 0, y: BOTTLE_MID, lift: 0.15, light: 0.8, others: 0.25 });
      f.cam = { x: mx, y: portrait ? 4.6 : 3.4, z: portrait ? 9.5 : 7.8 };
      f.look = { x: mx + (xs[b] - xs[a]) * 0.12, y: 0.4, z: 0 };
      f.bottles[a] = { lift: 0.15, spin: TAU, tilt: 0, light: 0.6 };
      return f;
    };

    const list = [{ at: 0, s: overview(), id: 'intro' }];
    // pozycja flakonu na ekranie dla paneli: komputer na boki, telefon w górnej części ekranu
    const P = portrait
      ? { title: [0, 0.34], notes: [0, 0.36], story: [0, 0.36], bottle: [0, 0.3], price: [0, 0.36] }
      : { title: [0.42, 0.02], notes: [0.4, 0], story: [-0.4, 0], bottle: [0.02, 0], price: [0.4, 0] };
    const D = portrait
      ? { title: 7.4, notes: 6.6, story: 6.2, bottle: 5.4, price: 7 }
      : { title: 7.2, notes: 6.2, story: 5.8, bottle: 4.8, price: 6.8 };
    for (let i = 0; i < n; i++) {
      const ps = panels(i);
      const at = Object.fromEntries(ps.map((el) => [el.dataset.panel, centerAt(el)]));
      if (i > 0) list.push({ at: (list[list.length - 1].at + at.title) / 2, s: fly(i - 1, i), id: `fly${i}` });
      list.push({ at: at.title, s: frameOn(i, { dist: D.title, sx: P.title[0], sy: P.title[1], spin: 0 }), id: `t${i}` });
      list.push({ at: at.notes, s: frameOn(i, { dist: D.notes, sx: P.notes[0], sy: P.notes[1], spin: -0.55, tilt: 0.04 }), id: `n${i}` });
      list.push({ at: at.story, s: frameOn(i, { dist: D.story, sx: P.story[0], sy: P.story[1], spin: Math.PI * 0.82, tilt: -0.05 }), id: `s${i}` });
      list.push({ at: at.bottle, s: frameOn(i, { dist: D.bottle, sx: P.bottle[0], sy: P.bottle[1], spin: TAU - 0.42, tilt: 0.1, elev: 0.55 }), id: `b${i}` });
      list.push({ at: at.price, s: frameOn(i, { dist: D.price, sx: P.price[0], sy: P.price[1], spin: TAU, light: 1.25 }), id: `p${i}` });
    }
    const signup = document.querySelector('[data-signup-section]');
    const end = signup.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.15;
    const outro = overview(1.18);
    outro.exposure = 0.55;
    outro.bottles.forEach((b) => { b.light = 0.7; b.spin = TAU; });
    list.push({ at: Math.max(end, list[list.length - 1].at + 10), s: outro, id: 'signup' });
    return list;
  }

  function apply(target, s, dur, at, timeline) {
    timeline.to(target.cam, { ...s.cam, duration: dur }, at)
      .to(target.look, { ...s.look, duration: dur }, at)
      .to(target, { fov: s.fov, exposure: s.exposure, duration: dur }, at);
    s.bottles.forEach((b, i) => timeline.to(target.bottles[i], { ...b, duration: dur }, at));
  }

  function rebuild() {
    st?.kill(); tl?.kill();
    keys = build();
    copyState(keys[0].s, scrollS);
    tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
    for (let k = 1; k < keys.length; k++) {
      const a = keys[k - 1], b = keys[k];
      // przelot: kamera najpierw w górę, potem w dół (ease out / in)
      apply(scrollS, b.s, Math.max(1, b.at - a.at), a.at, tl);
    }
    st = ScrollTrigger.create({
      start: 0, end: keys[keys.length - 1].at, scrub: small ? 0.7 : 1.1, animation: tl,
    });
    tl.progress(Math.min(1, window.scrollY / Math.max(1, keys[keys.length - 1].at)));
  }

  // ----- mieszanie przewijania i przelotu, co klatkę -----
  const mix = (a, b, t) => a + (b - a) * t;
  sc.onFrame = () => {
    const t = w.v;
    const src = t <= 0 ? scrollS : null;
    if (src) { copyState(scrollS, S); return; }
    for (const k of ['x', 'y', 'z']) { S.cam[k] = mix(scrollS.cam[k], over.cam[k], t); S.look[k] = mix(scrollS.look[k], over.look[k], t); }
    S.fov = mix(scrollS.fov, over.fov, t); S.exposure = mix(scrollS.exposure, over.exposure, t);
    S.bottles.forEach((b, i) => {
      const A = scrollS.bottles[i], B = over.bottles[i];
      b.lift = mix(A.lift, B.lift, t); b.spin = mix(A.spin, B.spin, t); b.tilt = mix(A.tilt, B.tilt, t); b.light = mix(A.light, B.light, t);
    });
  };

  // ----- przejście do celu: -1 kolekcja, 0..2 zapach, 3 zapis -----
  function goTo(idx, { focus } = {}) {
    if (busy || !keys) return;
    const id = idx < 0 ? 'intro' : idx >= n ? 'signup' : `t${idx}`;
    const key = keys.find((k) => k.id === id);
    if (!key) return;
    busy = true;
    const lenis = getLenis();
    lenis?.stop();
    copyState(S, over);
    w.v = 1;
    const fromIntro = window.scrollY < keys[1].at * 0.5 && idx >= 0 && idx < n;
    const ft = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: () => {
        // niewidoczny skok: oś czasu w miejscu docelowym ma ten sam kadr co koniec przelotu
        lenis?.start();
        scrollTo(key.at, { immediate: true, offset: 0 });
        ScrollTrigger.update();
        st.getTween()?.progress(1);
        tl.progress(key.at / keys[keys.length - 1].at);
        gsap.to(w, { v: 0, duration: 0.5, ease: 'power1.out', onComplete: () => { busy = false; } });
        focus?.focus({ preventScroll: true });
      },
    });
    if (fromIntro) {
      // klik w widoku kolekcji: najpierw flakon unosi się nad postumentem, reszta przygasa
      key.s.bottles.forEach((b, i) => ft.to(over.bottles[i], { lift: b.lift, light: b.light, duration: 1.1, ease: 'power3.out' }, 0));
      apply(over, key.s, 1.5, 0.75, ft);
    } else {
      apply(over, key.s, 1.8, 0, ft);
    }
  }

  // przebudowa po zmianie szerokości (zmiany samej wysokości paska adresu na telefonie pomijamy)
  let lastW = window.innerWidth, timer = 0;
  window.addEventListener('resize', () => {
    if (Math.abs(window.innerWidth - lastW) < 2 && small) return;
    lastW = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(() => { ScrollTrigger.refresh(); rebuild(); }, 220);
  });

  rebuild();
  return {
    goTo,
    rebuild,
    keys: () => keys,
    // który rozdział jest teraz na ekranie (-1 wstęp, n zapis)
    current() {
      if (!keys) return -1;
      const y = window.scrollY + window.innerHeight * 0.5;
      const sig = document.querySelector('[data-signup-section]').getBoundingClientRect().top + window.scrollY;
      if (y >= sig) return n;
      let c = -1;
      document.querySelectorAll('[data-chapter]').forEach((el) => {
        if (el.getBoundingClientRect().top + window.scrollY <= y) c = Number(el.dataset.chapter);
      });
      return c;
    },
    get busy() { return busy; },
  };
}
