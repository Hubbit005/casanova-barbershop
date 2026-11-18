// Odtwarzacz klatek sterowany przewijaniem: film z Higgsfield rozbity na WebP (scripts/perfume_media.py),
// rysowany na <canvas>. Klatki ładują się stopniowo (co 8., co 4., co 2., reszta), a do czasu
// wczytania rysowana jest najbliższa gotowa klatka, więc przewijanie działa od pierwszej chwili.
export function createFramePlayer(canvas, { count, src }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const imgs = new Array(count);
  let started = false, target = 0, shown = -1, raf = 0;

  const ready = (i) => imgs[i] && imgs[i].complete && imgs[i].naturalWidth > 0;
  const nearest = (i) => {
    for (let d = 0; d < count; d++) {
      if (i - d >= 0 && ready(i - d)) return i - d;
      if (i + d < count && ready(i + d)) return i + d;
    }
    return -1;
  };

  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; shown = -1; }
  };

  const draw = () => {
    raf = 0;
    fit();
    const i = nearest(target);
    if (i < 0 || i === shown) return;
    const img = imgs[i];
    // jak object-fit: cover, wyśrodkowane
    const s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    shown = i;
    canvas.classList.add('is-ready');
  };
  const request = () => { if (!raf) raf = requestAnimationFrame(draw); };

  const load = () => {
    if (started) return;
    started = true;
    const order = [];
    const seen = new Set();
    for (const step of [8, 4, 2, 1]) {
      for (let i = 0; i < count; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    }
    if (!seen.has(count - 1)) order.push(count - 1);
    // kilka równoległych pobrań, po kolei według ważności
    let next = 0;
    const pump = () => {
      if (next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = () => {
        if (Math.abs(i - target) < Math.abs(nearest(target) - target) || shown < 0) request();
        pump();
      };
      img.src = src(i);
      imgs[i] = img;
    };
    for (let k = 0; k < 4; k++) pump();
  };

  window.addEventListener('resize', request);
  return {
    load,
    seek(progress) {
      target = Math.max(0, Math.min(count - 1, Math.round(progress * (count - 1))));
      request();
    },
  };
}
