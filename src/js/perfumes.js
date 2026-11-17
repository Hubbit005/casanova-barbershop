// Scena perfum: wczytanie, reflektor, najechanie, wybór dotykiem, otwarcie podglądu 3D.
import { Dust } from './dust.js';
import { reducedMotion } from './motion.js';

const DEFAULT = 1; // bez najechania światło stoi na Nº2

export function initPerfumes() {
  const section = document.getElementById('perfumy');
  const stage = section?.querySelector('[data-stage]');
  if (!stage) return;
  const viewport = section.querySelector('[data-perf-viewport]');
  const bottles = [...stage.querySelectorAll('[data-bottle]')];
  const captions = [...stage.querySelectorAll('[data-caption]')];
  const picks = [...section.querySelectorAll('[data-pick]')];
  const openBtn = section.querySelector('[data-perf-open]');
  const xs = bottles.map((b) => parseFloat(b.style.getPropertyValue('--x')));
  const scroller = window.matchMedia('(max-width: 819.98px)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  let active = -1;
  let raised = -1;
  let lastPointer = 'mouse';
  let pointerAt = -1e9;
  let leaveTimer;

  const setActive = (i) => {
    if (i === active) return;
    active = i;
    stage.querySelector('[data-spot]').style.setProperty('--sx', xs[i]);
    bottles.forEach((b, k) => b.classList.toggle('is-lit', k === i));
    captions.forEach((c, k) => c.classList.toggle('is-lit', k === i));
    picks.forEach((p, k) => p.setAttribute('aria-pressed', String(k === i)));
  };
  const raise = (i) => {
    raised = i;
    bottles.forEach((b, k) => b.classList.toggle('is-raised', k === i));
  };
  setActive(DEFAULT);

  // ----- wczytanie sceny i zapalenie reflektora -----
  const dustCanvas = stage.querySelector('[data-dust]');
  let dust = null;
  const startDust = () => {
    if (reducedMotion() || !stage.classList.contains('is-lit')) return;
    dust ||= new Dust(dustCanvas);
    dust.start();
  };
  section.addEventListener('loopchange', (e) => (e.detail ? startDust() : dust?.stop()));

  const ignite = async () => {
    const img = stage.querySelector('.stage__bg img');
    try { if (!img.complete) await img.decode(); } catch { /* obraz i tak się pokaże */ }
    stage.classList.add('is-on');
    setTimeout(() => {
      stage.classList.add('is-lit');
      if (section.classList.contains('is-active')) startDust();
    }, reducedMotion() ? 0 : 1100);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); ignite(); }
    }, { threshold: 0.25 });
    io.observe(viewport);
    // obraz sceny zaczynamy pobierać wcześniej niż przy wejściu w ekran
    const pre = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { pre.disconnect(); stage.querySelector('.stage__bg img').loading = 'eager'; }
    }, { rootMargin: '600px 0px' });
    pre.observe(stage);
  } else ignite();

  // ----- otwarcie podglądu 3D (ładowany leniwie) -----
  const open = async (i) => {
    const { openViewer } = await import('./viewer.js');
    openViewer(i, bottles[i]);
  };

  // wstępne pobranie okna i Three.js przy pierwszej interakcji ze sceną
  let preloaded = false;
  const preload = () => {
    if (preloaded) return;
    preloaded = true;
    import('./viewer.js').then((m) => m.preloadViewer());
  };
  ['pointerenter', 'focusin', 'touchstart'].forEach((ev) => stage.addEventListener(ev, preload, { once: true, passive: true }));
  openBtn?.addEventListener('pointerenter', preload, { once: true });

  // ----- najechanie (mysz) i fokus (klawiatura) -----
  bottles.forEach((b, i) => {
    b.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; pointerAt = performance.now(); });
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(leaveTimer);
      setActive(i); raise(i);
    });
    b.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      raise(-1);
      leaveTimer = setTimeout(() => setActive(DEFAULT), 450);
    });
    b.addEventListener('focus', () => {
      if (scroller.matches) return; // w trybie przewijanym wybór robi przewijanie
      if (performance.now() - pointerAt < 800) return; // fokus od dotyku/myszy, nie z klawiatury
      clearTimeout(leaveTimer); setActive(i); raise(i);
    });
    b.addEventListener('blur', () => {
      if (scroller.matches) return;
      raise(-1);
      leaveTimer = setTimeout(() => { if (!stage.contains(document.activeElement)) setActive(DEFAULT); }, 50);
    });
    b.addEventListener('click', (e) => {
      const type = e.pointerType || lastPointer;
      const touch = type === 'touch' || type === 'pen';
      lastPointer = 'mouse';
      // dotyk: pierwsze dotknięcie = wybór, drugie = widok 3D
      if (touch && active !== i) {
        e.preventDefault();
        if (scroller.matches) scrollToBottle(i);
        else { setActive(i); raise(i); }
        return;
      }
      open(i);
    });
  });

  // ----- tryb przewijany (telefon) -----
  const scrollToBottle = (i, behavior = 'smooth') => {
    const stageW = stage.offsetWidth;
    const left = (xs[i] / 100) * stageW - viewport.clientWidth / 2;
    viewport.scrollTo({ left, behavior: reducedMotion() ? 'auto' : behavior });
  };
  let ticking = false;
  const onScroll = () => {
    if (ticking || !scroller.matches) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const center = viewport.scrollLeft + viewport.clientWidth / 2;
      const stageW = stage.offsetWidth;
      let best = 0, dist = Infinity;
      xs.forEach((x, k) => { const d = Math.abs((x / 100) * stageW - center); if (d < dist) { dist = d; best = k; } });
      setActive(best);
      raise(dist < viewport.clientWidth * 0.12 ? best : -1);
    });
  };
  viewport.addEventListener('scroll', onScroll, { passive: true });
  const applyMode = () => {
    if (scroller.matches) {
      requestAnimationFrame(() => { scrollToBottle(active < 0 ? DEFAULT : active, 'auto'); onScroll(); });
    } else {
      raise(-1); setActive(DEFAULT);
    }
  };
  scroller.addEventListener?.('change', applyMode);
  window.addEventListener('resize', () => { if (scroller.matches) scrollToBottle(active, 'auto'); });
  applyMode();

  picks.forEach((p, i) => p.addEventListener('click', () => {
    if (scroller.matches) scrollToBottle(i); else { setActive(i); raise(i); }
  }));
  openBtn?.addEventListener('click', () => open(active));

  // jeśli dotyk na urządzeniu bez hover poza sceną, flakon opada
  document.addEventListener('pointerdown', (e) => {
    if (!fine.matches && !scroller.matches && !stage.contains(e.target)) { raise(-1); setActive(DEFAULT); }
  });
}
