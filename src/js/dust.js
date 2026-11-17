// Drobinki kurzu w snopie reflektora (canvas). Rysowane tylko wewnątrz stożka.
export class Dust {
  constructor(canvas, count = 34) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.count = count;
    this.parts = [];
    this.running = false;
    this.last = 0;
    this.loop = this.loop.bind(this);
    this.resize = this.resize.bind(this);
    if ('ResizeObserver' in window) new ResizeObserver(this.resize).observe(canvas);
    this.resize();
  }
  resize() {
    const r = this.c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.scale = this.w / 400; // prędkości i rozmiary względem szerokości snopa
    if (!this.parts.length) for (let i = 0; i < this.count; i++) this.parts.push(this.spawn(true));
  }
  // połowa szerokości stożka na danej wysokości (0 = góra, 1 = dół), jak w clip-path
  halfWidth(t) { return 0.07 + (0.46 - 0.07) * t; }
  spawn(anywhere) {
    const t = anywhere ? 0.12 + Math.random() * 0.85 : 0.97;
    return {
      t, // wysokość 0..1
      u: (Math.random() * 2 - 1) * 0.85, // położenie poziome względem szerokości stożka
      v: 8 + Math.random() * 7, // px/s w górę
      drift: (Math.random() - 0.5) * 0.06,
      r: 0.5 + Math.random() * 1.3,
      a: 0.25 + Math.random() * 0.55,
      ph: Math.random() * Math.PI * 2,
      tw: 0.8 + Math.random() * 2.2,
    };
  }
  start() { if (!this.running) { this.running = true; this.last = performance.now(); requestAnimationFrame(this.loop); } }
  stop() { this.running = false; }
  loop(now) {
    if (!this.running) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      p.t -= (p.v * this.scale * dt) / h;
      p.u += p.drift * dt;
      if (p.t < 0.1 || Math.abs(p.u) > 0.95) { this.parts[i] = this.spawn(false); continue; }
      const x = w / 2 + p.u * this.halfWidth(p.t) * w;
      const y = p.t * h;
      // wygaszanie przy górze snopa i miganie
      const fade = Math.min(1, (p.t - 0.1) / 0.25) * (1 - Math.abs(p.u) * 0.6);
      const tw = 0.55 + 0.45 * Math.sin(now / 1000 * p.tw + p.ph);
      ctx.globalAlpha = p.a * fade * tw;
      ctx.fillStyle = '#FFE6C4';
      ctx.beginPath();
      ctx.arc(x, y, p.r * Math.max(0.7, this.scale), 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(this.loop);
  }
}
