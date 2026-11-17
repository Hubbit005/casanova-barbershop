// Karuzela opinii: auto-przesuwanie co 5 s, pauza przy najechaniu/fokusie/poza ekranem,
// przeciąganie i swipe, strzałki, kropki. Pętla bez końca dzięki klonom na brzegach.
import { reducedMotion } from './motion.js';

const INTERVAL = 5000;
const CLONES = 3;

export function initCarousel() {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const section = root.closest('section');
  const viewport = root.querySelector('[data-viewport]');
  const track = root.querySelector('[data-track]');
  const dotsWrap = root.querySelector('[data-dots]');
  const slides = [...track.children];
  const n = slides.length;
  slides.forEach((s, i) => s.style.setProperty('--i', String(i)));

  // klony na obu końcach (dla nieskończonej pętli), niedostępne dla czytników ekranu i klawiatury
  const mk = (s) => { const c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.inert = true; c.classList.add('is-clone'); return c; };
  slides.slice(-CLONES).reverse().forEach((s) => track.prepend(mk(s)));
  slides.slice(0, CLONES).forEach((s) => track.append(mk(s)));
  const all = [...track.children];

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'carousel__dot';
    b.setAttribute('aria-label', `Opinia ${i + 1}`);
    b.addEventListener('click', () => { go(i + CLONES, true); });
    dotsWrap.append(b);
    return b;
  });

  let pos = CLONES + 0; // indeks w `all`
  let offset = 0; // przesunięcie w trakcie przeciągania
  let step = 0, cw = 0;

  const measure = () => {
    const a = all[0].getBoundingClientRect(), b = all[1].getBoundingClientRect();
    cw = a.width; step = b.left - a.left;
  };
  const xFor = (p) => viewport.clientWidth / 2 - (p * step + cw / 2);
  const render = (animate) => {
    track.classList.toggle('is-animating', !!animate);
    track.style.transform = `translate3d(${xFor(pos) + offset}px,0,0)`;
    const vw = viewport.clientWidth;
    all.forEach((s, k) => {
      const left = xFor(pos) + k * step;
      const fully = left >= -1 && left + cw <= vw + 1;
      s.classList.toggle('is-dim', !fully);
    });
    const real = ((pos - CLONES) % n + n) % n;
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === real)));
  };
  const go = (p, user = false) => {
    pos = p; offset = 0;
    render(!reducedMotion());
    if (user) { track.setAttribute('aria-live', 'polite'); restart(); }
  };
  // po przejściu w obszar klonów przeskocz bez animacji na odpowiadający oryginał
  track.addEventListener('transitionend', (e) => {
    if (e.target !== track) return;
    if (pos < CLONES) { pos += n; render(false); }
    else if (pos >= CLONES + n) { pos -= n; render(false); }
  });

  // ----- auto-przesuwanie -----
  let timer = 0;
  const paused = { hover: false, focus: false, offscreen: true, hidden: false, drag: false };
  const canRun = () => !reducedMotion() && !Object.values(paused).some(Boolean);
  const restart = () => {
    clearInterval(timer);
    if (canRun()) timer = setInterval(() => { track.setAttribute('aria-live', 'off'); go(pos + 1); }, INTERVAL);
  };
  root.addEventListener('mouseenter', () => { paused.hover = true; restart(); });
  root.addEventListener('mouseleave', () => { paused.hover = false; restart(); });
  root.addEventListener('focusin', () => { paused.focus = true; restart(); });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) { paused.focus = false; restart(); } });
  document.addEventListener('visibilitychange', () => { paused.hidden = document.hidden; restart(); });
  section.addEventListener('loopchange', (e) => { paused.offscreen = !e.detail; restart(); });

  root.querySelector('[data-prev]').addEventListener('click', () => go(pos - 1, true));
  root.querySelector('[data-next]').addEventListener('click', () => go(pos + 1, true));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(pos - 1, true); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(pos + 1, true); }
  });

  // ----- przeciąganie / swipe -----
  let startX = 0, startY = 0, dragging = false, decided = false, t0 = 0;
  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    startX = e.clientX; startY = e.clientY; t0 = performance.now();
    dragging = true; decided = false; paused.drag = true; restart();
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!decided) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      decided = true;
      if (Math.abs(dy) > Math.abs(dx)) { dragging = false; paused.drag = false; restart(); return; } // przewijanie strony
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add('is-dragging');
    }
    offset = dx;
    render(false);
  });
  const end = (e) => {
    if (!dragging) return;
    dragging = false; paused.drag = false;
    viewport.classList.remove('is-dragging');
    const dx = offset, v = dx / Math.max(1, performance.now() - t0);
    let d = 0;
    if (Math.abs(dx) > step * 0.22 || Math.abs(v) > 0.45) d = dx < 0 ? 1 : -1;
    if (Math.abs(dx) > step * 1.2) d = Math.round(-dx / step);
    go(pos + d, true);
  };
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);
  // blokada kliknięć w treść po przeciągnięciu
  viewport.addEventListener('click', (e) => { if (Math.abs(offset) > 5) e.preventDefault(); }, true);

  const onResize = () => { measure(); render(false); };
  window.addEventListener('resize', onResize);
  measure(); render(false);
  document.fonts?.ready.then(onResize);

  // wejście kart (stagger) przy pierwszym pokazaniu
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      root.classList.add('is-in');
      setTimeout(() => root.classList.add('is-settled'), 1400);
    }, { threshold: 0.2 });
    io.observe(root);
  } else root.classList.add('is-in', 'is-settled');
}
