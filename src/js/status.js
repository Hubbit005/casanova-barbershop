// Wypełnia elementy ze statusem salonu na żywo i odświeża je co minutę.
// Użycie w HTML: <span data-status="nova-park" data-status-format="long|short"></span>
// Element dostaje klasę is-open / is-closed (styl kropki „●” robi CSS, bez animacji).

import { SALON_BY_ID } from '../data/salons.js';
import { getStatus, statusLong, statusShort } from './hours.js';

function render(root) {
  root.querySelectorAll('[data-status]').forEach((el) => {
    const salon = SALON_BY_ID[el.dataset.status];
    if (!salon) return;
    const s = getStatus(salon);
    el.textContent = el.dataset.statusFormat === 'short' ? statusShort(s) : statusLong(s);
    el.classList.toggle('is-open', s.state === 'open');
    el.classList.toggle('is-closed', s.state !== 'open');
  });
}

let timer;
export function initStatus(root = document) {
  render(root);
  clearInterval(timer);
  // odświeżanie na pełnej minucie
  const msToMinute = 60000 - (Date.now() % 60000);
  timer = setTimeout(() => {
    render(root);
    timer = setInterval(() => render(root), 60000);
  }, msToMinute);
}
