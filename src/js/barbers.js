// Zakładki barberów (O nas): role="tablist", obsługa klawiaturą (strzałki, Home, End), klik płynnie
// podmienia karty (krótkie przenikanie; przy reduced motion od razu). Domyślnie NoVa Park.
// Karta: portret (na razie inicjał), imię, specjalność *, „Zarezerwuj u {imię w dopełniaczu}” do Booksy salonu.
import { BARBERS } from '../data/barbers.js';
import { SALON_BY_ID } from '../data/salons.js';
import { bindBooksy } from './toast.js';
import { reducedMotion } from './motion.js';

const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function cards(salonId) {
  return BARBERS[salonId].map((b) => `
    <article class="bcard">
      <div class="bcard__photo" aria-hidden="true">
        <span class="bcard__initial">${esc(b.name[0])}</span>
        <span class="bcard__ph">zdjęcie barbera</span>
      </div>
      <h3 class="bcard__name">${esc(b.name)}</h3>
      <!-- TODO: fikcja: specjalność poglądowa -->
      <p class="bcard__spec">${esc(b.spec)}*</p>
      <a class="btn btn--outline bcard__cta" href="${SALON_BY_ID[salonId].booksy}" data-booksy="${salonId}">Zarezerwuj u ${esc(b.gen)}<span class="visually-hidden"> w salonie ${esc(SALON_BY_ID[salonId].name)} (Booksy, nowa karta)</span></a>
    </article>`).join('');
}

export function initBarbers() {
  const root = document.querySelector('[data-barbers]');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panel = root.querySelector('[data-barbers-panel]');
  const note = root.querySelector('[data-barbers-note]');
  let current = null;
  let swapTimer;

  const render = (id) => {
    panel.innerHTML = cards(id);
    bindBooksy(panel);
    note.textContent = `Imiona z profilu ${SALON_BY_ID[id].name} w Booksy. * Specjalności to treść poglądowa. Do podmiany na dane salonu.`;
  };

  const select = (tab, focus = false) => {
    const id = tab.dataset.salon;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    if (focus) tab.focus();
    if (id === current) return;
    current = id;
    clearTimeout(swapTimer);
    if (reducedMotion() || !panel.children.length) { render(id); return; }
    panel.classList.add('is-swapping');           // przenikanie: wygaszenie, podmiana, rozjaśnienie
    swapTimer = setTimeout(() => {
      render(id);
      requestAnimationFrame(() => panel.classList.remove('is-swapping'));
    }, 220);
  };

  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab)));
  root.querySelector('[data-barbers-tabs]').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (e.key === 'Home') next = tabs[0];
    else if (e.key === 'End') next = tabs[tabs.length - 1];
    if (!next) return;
    e.preventDefault();
    select(next, true);
  });

  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
}
