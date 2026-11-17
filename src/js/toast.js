// Krótki komunikat dla akcji demonstracyjnych (Booksy, koszyk)
let timer;
export function toast(msg) {
  const el = document.querySelector('[data-toast]');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('is-on'), 3200);
}

// TODO [DO UZUPEŁNIENIA]: adres profilu Booksy. Po uzupełnieniu wpisz go tutaj
// albo bezpośrednio w atrybutach href elementów [data-booksy] w index.html.
export const BOOKSY_URL = '';

export function initDemoLinks() {
  document.querySelectorAll('[data-booksy]').forEach((a) => {
    if (BOOKSY_URL) {
      a.href = BOOKSY_URL;
      a.target = '_blank';
      a.rel = 'noopener';
      return;
    }
    a.addEventListener('click', (e) => {
      if (a.getAttribute('href') !== '#') return;
      e.preventDefault();
      toast('Rezerwacja przez Booksy: link do uzupełnienia w wersji produkcyjnej.');
    });
  });
}

// linki do profili społecznościowych [DO UZUPEŁNIENIA]
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-todo-link]');
  if (!a || a.getAttribute('href') !== '#') return;
  e.preventDefault();
  toast(`${a.textContent.trim()}: link do uzupełnienia.`);
});
