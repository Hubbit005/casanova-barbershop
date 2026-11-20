// Bon podarunkowy (strona główna): wybór wariantu zmienia napis na karcie bonu i pokazuje flakon Nº1.
export function initGift() {
  const root = document.querySelector('[data-gift]');
  if (!root) return;
  const card = root.querySelector('[data-gift-card]');
  const name = root.querySelector('[data-gift-name]');
  const sync = () => {
    const input = root.querySelector('input[name="bon"]:checked');
    if (!input) return;
    name.textContent = input.dataset.card;
    card.classList.toggle('has-bottle', input.hasAttribute('data-bottle'));
  };
  root.addEventListener('change', sync);
  sync();
}
