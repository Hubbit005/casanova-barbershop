// Okno podglądu flakonu: wysunięcie flakonu do przodu (FLIP), potem model 3D (Three.js, leniwie).
import { PERFUMES } from './perfumes-data.js';
import { reducedMotion } from './motion.js';
import { toast } from './toast.js';
import { fitFraction, MODEL_RATIO } from './fit.js';

let dlg, els, viewer, viewerPromise, current = -1, origin = null, closing = false, lastFocus = null;
const EASE = 'cubic-bezier(.2,.7,.2,1)';

const loadViewer = () => {
  viewerPromise ||= import('./bottle3d.js').then(({ createViewer }) => {
    try {
      viewer = createViewer(els.canvas, { reduced: reducedMotion() });
    } catch (err) {
      console.warn('WebGL niedostępny, zostaje podgląd 2D', err);
      viewer = null;
    }
    return viewer;
  });
  return viewerPromise;
};

function build() {
  dlg = document.createElement('div');
  dlg.className = 'viewer';
  dlg.hidden = true;
  dlg.setAttribute('role', 'dialog');
  dlg.setAttribute('aria-modal', 'true');
  dlg.setAttribute('aria-labelledby', 'viewer-title');
  dlg.setAttribute('aria-describedby', 'viewer-desc');
  dlg.innerHTML = `
    <div class="viewer__backdrop" data-close></div>
    <div class="viewer__stage" data-stage3d>
      <canvas class="viewer__canvas" tabindex="0" aria-label="Model 3D flakonu. Przeciągnij lub użyj strzałek, aby obrócić; plus i minus przybliżają."></canvas>
      <p class="viewer__hint" aria-hidden="true">Przeciągnij, aby obrócić w dowolną stronę</p>
      <p class="viewer__loading" aria-hidden="true">Wczytywanie modelu</p>
    </div>
    <div class="viewer__panel">
      <p class="viewer__no" data-no></p>
      <h2 class="viewer__name" id="viewer-title" data-name></h2>
      <span class="rule" aria-hidden="true"></span>
      <p class="viewer__desc" id="viewer-desc" data-desc></p>
      <dl class="viewer__notes">
        <dt>Nuty</dt><dd data-notes></dd>
        <dt>Pojemność</dt><dd>Eau de parfum <!-- TODO [DO UZUPEŁNIENIA]: pojemność sprzedażowa (na etykiecie 100 ml) --><span data-vol>[do uzupełnienia]</span></dd>
      </dl>
      <div class="viewer__buy">
        <p class="viewer__price" data-price></p>
        <button type="button" class="btn btn--red" data-cart>Dodaj do koszyka</button>
      </div>
      <p class="viewer__note">Projekt koncepcyjny. Opisy i nuty to propozycja.</p>
    </div>
    <button type="button" class="viewer__close" data-close-btn aria-label="Zamknij podgląd">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
    </button>
    <img class="viewer__fly" alt="" aria-hidden="true" data-fly />`;
  document.body.append(dlg);
  els = {
    stage: dlg.querySelector('[data-stage3d]'),
    canvas: dlg.querySelector('canvas'),
    fly: dlg.querySelector('[data-fly]'),
    no: dlg.querySelector('[data-no]'),
    name: dlg.querySelector('[data-name]'),
    desc: dlg.querySelector('[data-desc]'),
    notes: dlg.querySelector('[data-notes]'),
    price: dlg.querySelector('[data-price]'),
    close: dlg.querySelector('[data-close-btn]'),
  };

  dlg.querySelector('[data-close]').addEventListener('click', close);
  els.close.addEventListener('click', close);
  dlg.querySelector('[data-cart]').addEventListener('click', () => {
    toast(`${PERFUMES[current].no} ${PERFUMES[current].name}: wersja demonstracyjna, koszyk nie jest jeszcze podłączony.`);
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...dlg.querySelectorAll('button, canvas[tabindex], [href]')].filter((n) => n.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // klik w puste tło sceny 3D (bez przeciągania i poza modelem) zamyka okno
  let down = null;
  els.canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  els.canvas.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 400;
    down = null;
    if (moved < 6 && quick && viewer && !viewer.hits(e.clientX, e.clientY)) close();
  });
  els.stage.addEventListener('click', (e) => { if (e.target === els.stage) close(); });
}

function fill(p) {
  els.no.textContent = p.no;
  els.name.textContent = p.name;
  els.desc.textContent = p.desc;
  els.notes.textContent = p.notes.join(', ');
  // TODO [DO UZUPEŁNIENIA]: ceny
  els.price.innerHTML = p.price ? p.price : 'Cena <span class="todo">[do uzupełnienia]</span>';
}

function startFraction() {
  const r = els.stage.getBoundingClientRect();
  return fitFraction(r.width / r.height);
}

// docelowy prostokąt flakonu na środku sceny 3D (ten sam rozmiar co model w widoku startowym)
function targetRect(fraction) {
  const r = els.stage.getBoundingClientRect();
  const h = r.height * fraction;
  const w = h * MODEL_RATIO;
  return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
}
function place(el, r) {
  Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
}
function flipFrom(el, from, to) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
}

export async function openViewer(index, bottleBtn) {
  if (!dlg) build();
  if (!dlg.hidden) return;
  current = index;
  origin = bottleBtn;
  lastFocus = document.activeElement;
  const p = PERFUMES[index];
  fill(p);
  const reduced = reducedMotion();
  const vp = loadViewer();

  const srcImg = bottleBtn.querySelector('img');
  const from = srcImg.getBoundingClientRect();
  els.fly.src = srcImg.currentSrc || srcImg.src;

  dlg.hidden = false;
  dlg.classList.remove('is-3d', 'is-open', 'is-closing');
  document.documentElement.classList.add('viewer-open');
  document.querySelectorAll('body > header, main, footer').forEach((n) => { n.inert = true; });
  bottleBtn.classList.add('is-away');

  // wysunięcie flakonu do przodu w powiększeniu
  const to = targetRect(startFraction());
  place(els.fly, to);
  els.fly.style.opacity = '1';
  els.fly.style.transform = flipFrom(els.fly, from, to);
  void dlg.offsetWidth;
  dlg.classList.add('is-open');
  const anim = reduced ? null : els.fly.animate(
    [{ transform: flipFrom(els.fly, from, to) }, { transform: 'none' }],
    { duration: 900, easing: EASE, fill: 'forwards' },
  );
  els.fly.style.transform = 'none';
  els.close.focus({ preventScroll: true });

  const [v] = await Promise.all([vp, anim?.finished.catch(() => {})]);
  if (closing || dlg.hidden) return;
  if (!v) { dlg.classList.add('is-2d'); return; }
  v.setPerfume(p);
  v.resetView();
  v.renderOnce();
  // dopasuj wielkość obrazka do faktycznego modelu i przenikanie w 3D
  place(els.fly, targetRect(startFraction()));
  v.start();
  requestAnimationFrame(() => dlg.classList.add('is-3d'));
}

export async function close() {
  if (!dlg || dlg.hidden || closing) return;
  closing = true;
  const reduced = reducedMotion();
  const img = origin?.querySelector('img');
  const to = img?.getBoundingClientRect();
  viewer?.stop(); // ostatnia klatka zostaje na płótnie podczas wygaszania
  dlg.classList.remove('is-3d');
  dlg.classList.add('is-closing');
  if (!reduced && to && to.width) {
    const from = els.fly.getBoundingClientRect();
    const fr = { left: from.left, top: from.top, width: from.width, height: from.height };
    await new Promise((r) => setTimeout(r, 220));
    const a = els.fly.animate(
      [{ transform: 'none' }, { transform: flipFrom(els.fly, to, fr) }],
      { duration: 700, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' },
    );
    await a.finished.catch(() => {});
    a.cancel();
  }
  dlg.hidden = true;
  dlg.classList.remove('is-open', 'is-closing', 'is-2d');
  origin?.classList.remove('is-away');
  document.documentElement.classList.remove('viewer-open');
  document.querySelectorAll('body > header, main, footer').forEach((n) => { n.inert = false; });
  (lastFocus || origin)?.focus({ preventScroll: true });
  closing = false;
}

export const preloadViewer = () => { if (!dlg) build(); loadViewer(); };
