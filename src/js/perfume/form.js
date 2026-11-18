// Formularz zapisu na premierę. W demo nic nie jest wysyłane: walidacja i komunikat.
// TODO [DO UZUPEŁNIENIA]: miejsce zapisu danych (np. newsletter, formularz serwerowy) i polityka prywatności.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initSignupForm() {
  const form = document.querySelector('[data-signup-form]');
  if (!form) return;
  const email = form.elements.email;
  const consent = form.elements.consent;
  const done = form.querySelector('[data-done]');
  const err = (name, msg) => {
    const el = form.querySelector(`[data-err="${name}"]`);
    const input = form.elements[name];
    el.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const check = () => {
    let ok = true;
    if (!email.value.trim()) { err('email', 'Podaj adres e-mail.'); ok = false; }
    else if (!EMAIL.test(email.value.trim())) { err('email', 'Sprawdź adres e-mail, np. jan@example.pl.'); ok = false; }
    else err('email', '');
    if (!consent.checked) { err('consent', 'Zaznacz zgodę, żebyśmy mogli napisać o premierze.'); ok = false; }
    else err('consent', '');
    return ok;
  };
  email.addEventListener('blur', () => { if (email.value) check(); });
  consent.addEventListener('change', () => { if (form.dataset.tried) check(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.dataset.tried = '1';
    done.textContent = '';
    if (!check()) {
      (form.querySelector('[aria-invalid="true"]') || email).focus();
      return;
    }
    // TODO: tu wysyłka danych (fetch do usługi zapisu). W demo dane nie opuszczają przeglądarki.
    form.reset();
    delete form.dataset.tried;
    form.classList.add('is-done');
    done.textContent = 'Dziękujemy, damy znać o premierze.';
  });
}
