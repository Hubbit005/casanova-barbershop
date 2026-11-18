// Zrzuty kadrów (Playwright) w wybranych punktach przewijania.
// Użycie: node scripts/shots.mjs <katalog> <ścieżka> <szerokości> <pozycje>
//   pozycje: lista wielokrotności wysokości ekranu, np. "0,0.5,1.2"
// Przykład: node scripts/shots.mjs docs/zrzuty/etap1 / 375,768,1440 0,0.6
// Wymaga działającego `npm run preview` (port 4173). DPR 1 do własnej oceny, DPR=2 przez env.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const [out = 'screens', path = '/', widthsArg = '375,768,1440', posArg = '0'] = process.argv.slice(2);
const base = process.env.URL || 'http://localhost:4173/casanova-barbershop';
const dpr = Number(process.env.DPR || 1);
const prefix = process.env.PREFIX || 'kadr';
mkdirSync(out, { recursive: true });

const heights = { 375: 812, 414: 896, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const w of widthsArg.split(',').map(Number)) {
  const h = heights[w] || 900;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 768 });
  page.on('pageerror', (e) => console.log('BŁĄD strony:', e.message));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3600);
  for (const p of posArg.split(',').map(Number)) {
    // przewijanie małymi krokami (jak kółkiem), żeby sekwencje ScrollTrigger się zaktualizowały
    const target = Math.round(p * h);
    const cur = await page.evaluate(() => window.scrollY);
    const steps = Math.max(1, Math.ceil(Math.abs(target - cur) / 120));
    for (let i = 1; i <= steps; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(cur + ((target - cur) * i) / steps));
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${out}/${prefix}-${w}-${String(p).replace('.', '_')}.png` });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) console.log(w, 'poziomy overflow:', overflow);
  await page.close();
}
await browser.close();
