// Krótki komunikat dla akcji demonstracyjnych (newsletter, linki do uzupełnienia)
import { SALON_BY_ID, BOOKSY_DEFAULT } from '../data/salons.js';

let timer;
export function toast(msg) {
  const el = document.querySelector('[data-toast]');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('is-on'), 3200);
}

/**
 * Przyciski rezerwacji: [data-booksy] otwiera profil Booksy w nowej karcie.
 * data-booksy="askana" (id z src/data/salons.js) wskazuje salon; puste = NoVa Park [Z].
 */
export function bindBooksy(root = document) {
  root.querySelectorAll('[data-booksy]').forEach((a) => {
    a.href = SALON_BY_ID[a.dataset.booksy]?.booksy || BOOKSY_DEFAULT;
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

export function initDemoLinks() {
  bindBooksy();
}

// linki do profili społecznościowych i polityki prywatności [DO UZUPEŁNIENIA]
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-todo-link]');
  if (!a || a.getAttribute('href') !== '#') return;
  e.preventDefault();
  toast(`${a.textContent.trim()}: link do uzupełnienia.`);
});
