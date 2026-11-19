// Zapis e-mail w stopce. W demo bez backendu: walidacja i komunikat (toast).
// TODO [DO UZUPEŁNIENIA]: usługa zapisu (newsletter) i zgoda RODO przed wdrożeniem.
import { toast } from './toast.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initNewsletter() {
  document.querySelectorAll('[data-newsletter]').forEach((form) => {
    const input = form.elements.email;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!EMAIL.test(value)) {
        input.setAttribute('aria-invalid', 'true');
        toast(value ? 'Sprawdź adres e-mail, np. jan@example.pl.' : 'Podaj adres e-mail.');
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      form.reset();
      toast('Dziękujemy, damy znać o premierze perfum i nowościach. (Demo: adres nie został nigdzie wysłany.)');
    });
  });
}
