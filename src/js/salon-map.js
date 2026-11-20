// Mapa salonów (Lokalizacje): Leaflet + kafle CARTO „dark_all” (bez klucza API) [Z], 4 pinezki.
// Klik pinezki podświetla salon na liście, klik nazwy na liście (albo „Zobacz na mapie” przy salonie)
// podświetla pinezkę i przesuwa mapę. Leaflet ładuje się leniwie, gdy sekcja zbliża się do ekranu.
//
// Zamiana na Google Maps (wymaga klucza): zob. README repozytorium, sekcja „Mapa”.
import { SALONS, SALON_BY_ID } from '../data/salons.js';
import { reducedMotion } from './motion.js';

export function initSalonMap() {
  const root = document.querySelector('[data-salon-map]');
  if (!root) return;
  const canvas = root.querySelector('[data-map-canvas]');
  const items = [...root.querySelectorAll('[data-map-item]')];
  let map = null;
  const markers = {};
  let active = null;
  let pending = null;

  const highlight = (id, { pan = true } = {}) => {
    active = id;
    items.forEach((li) => li.classList.toggle('is-active', li.dataset.mapItem === id));
    Object.entries(markers).forEach(([key, m]) => {
      const el = m.getElement();
      el?.classList.toggle('is-active', key === id);
      if (key === id) m.setZIndexOffset(1000); else m.setZIndexOffset(0);
    });
    if (!map) { pending = id; return; }
    if (pan) {
      const s = SALON_BY_ID[id];
      const zoom = Math.max(map.getZoom(), 14);
      if (reducedMotion()) map.setView([s.lat, s.lng], zoom, { animate: false });
      else map.flyTo([s.lat, s.lng], zoom, { duration: 0.9 });
    }
  };

  // lista i linki „Zobacz na mapie” przy salonach (te drugie przewijają do #mapa przez motion.js)
  document.querySelectorAll('[data-map-pick]').forEach((el) => {
    el.addEventListener('click', () => highlight(el.dataset.mapPick));
  });

  const build = async () => {
    const [{ default: L }] = await Promise.all([
      import('leaflet'),
      import('leaflet/dist/leaflet.css'),
    ]);
    map = L.map(canvas, {
      scrollWheelZoom: false,   // kółko przewija stronę, nie mapę
      zoomControl: true,
      attributionControl: false, // podpis źródeł pod mapą (.map__credit)
      zoomSnap: 0.25,
    });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd', maxZoom: 19,
    }).addTo(map);

    for (const s of SALONS) {
      const icon = L.divIcon({
        className: 'pin',
        html: `<span class="pin__dot"></span><span class="pin__label">${s.name}</span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      const m = L.marker([s.lat, s.lng], { icon, title: s.name, alt: s.name, keyboard: true, riseOnHover: true }).addTo(map);
      m.on('click', () => highlight(s.id, { pan: false }));
      markers[s.id] = m;
    }
    map.fitBounds(L.latLngBounds(SALONS.map((s) => [s.lat, s.lng])), { padding: [48, 48] });
    if (pending || active) highlight(pending || active, { pan: !!pending });
  };

  // leniwe ładowanie: 600 px przed sekcją
  if (!('IntersectionObserver' in window)) { build(); return; }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); build(); }
  }, { rootMargin: '600px 0px' });
  io.observe(root);
}
