// Tło sekcji „Wybierz swój salon”: nieregularny plaster heksagonalnych lamp jak na suficie salonu.
// Ostre kontury (SVG, bez rozmycia), ciepły złoty #C8A15A, krycie do ok. 45%: najmocniejszy w środku,
// słabszy przy krawędziach (stroke-opacity komórek + maska radialna w CSS). Część komórek pominięta.
// Wzór jest stały (ziarno losowania), więc wygląda tak samo przy każdym wejściu.

const NS = 'http://www.w3.org/2000/svg';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function initHoneycomb(root = document) {
  root.querySelectorAll('[data-honeycomb]').forEach((host) => {
    const W = 1440, H = 760, R = 62;              // viewBox i promień komórki (płaski bok u góry)
    const rand = rng(1907);
    const cx = W * 0.56, cy = H * 0.5;            // środek najmocniejszego świecenia
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('focusable', 'false');
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('fill', 'none');
    g.setAttribute('stroke', '#C8A15A');
    g.setAttribute('stroke-width', '1.6');
    g.setAttribute('stroke-linejoin', 'miter');
    const dx = R * 1.5, dy = Math.sqrt(3) * R;
    const hex = (x, y) => Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i;
      return `${(x + R * Math.cos(a)).toFixed(1)},${(y + R * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    for (let c = -1; c * dx < W + R; c += 1) {
      for (let r = -1; r * dy < H + R; r += 1) {
        const x = c * dx, y = r * dy + (c % 2 ? dy / 2 : 0);
        const d = Math.hypot((x - cx) / (W * 0.55), (y - cy) / (H * 0.62)); // 0 w środku, ~1 przy krawędzi
        // im dalej od środka, tym częściej komórka jest pominięta
        if (rand() < 0.12 + d * 0.38) continue;
        const poly = document.createElementNS(NS, 'polygon');
        poly.setAttribute('points', hex(x, y));
        const op = Math.max(0.06, 0.45 * (1 - d * 0.7) * (0.6 + rand() * 0.4));
        poly.setAttribute('stroke-opacity', op.toFixed(2));
        g.append(poly);
      }
    }
    svg.append(g);
    host.replaceChildren(svg);
  });
}
