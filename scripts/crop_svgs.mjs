// Przycina viewBox ilustracji SVG do zawartości, usuwa prostokąt tła i metadane.
// Uruchomienie: node scripts/crop_svgs.mjs  (wymaga Playwright z Chromium)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const SRC = new URL('../source/ilustracje/', import.meta.url);
const OUT = new URL('../src/assets/ilustracje/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// tło do usunięcia + kolor „dziur” (pakiet ma tło #111, sekcja usług #0E0E0E)
const files = {
  '01_wnetrze.svg': { bg: 'rgb(247,245,241)' },
  '02_barberzy.svg': { bg: 'rgb(247,245,241)' },
  '03_booksy_50.svg': { bg: 'rgb(247,245,241)' },
  '06_pakiet.svg': { bg: 'rgb(17,17,17)', recolor: 'rgb(14,14,14)' },
};
const PAD = 0.04; // margines względem większego boku

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, opt] of Object.entries(files)) {
  let svg = readFileSync(new URL(name, SRC), 'utf8');
  svg = svg.replace(/<metadata>[\s\S]*?<\/metadata>/g, '');
  // usuń pierwszy path = pełnoekranowy prostokąt tła
  svg = svg.replace(/<path[^>]*d="M 0 0 L 2048 0 L 2048 2048 L 0 2048 L 0 0 z"\s*\/>/, '');
  await page.setContent(`<html><body>${svg}</body></html>`);
  const box = await page.evaluate((bg) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of document.querySelectorAll('svg path')) {
      if (p.getAttribute('fill') === bg) continue;
      const b = p.getBBox();
      if (b.width * b.height < 4) continue;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    return { x0, y0, x1, y1 };
  }, opt.bg);
  const w = box.x1 - box.x0, h = box.y1 - box.y0;
  const pad = Math.max(w, h) * PAD;
  const vb = [box.x0 - pad, box.y0 - pad, w + 2 * pad, h + 2 * pad].map((v) => Math.round(v));
  svg = svg
    .replace(/viewBox="[^"]*"/, `viewBox="${vb.join(' ')}"`)
    .replace(/ width="\d+" height="\d+"/, ` width="${vb[2]}" height="${vb[3]}"`)
    .replace(/ preserveAspectRatio="none"/, '')
    .replace(/ xmlns:c2pa="[^"]*"/, '')
    .replace(/ style="display: block;"/, '')
    .replace(/ transform="translate\(0,0\)"/g, '');
  if (opt.recolor) svg = svg.split(`fill="${opt.bg}"`).join(`fill="${opt.recolor}"`);
  writeFileSync(new URL(name, OUT), svg);
  console.log(name, vb.join(' '), (svg.length / 1024).toFixed(1) + ' KB');
}
await browser.close();
