// Zrzuty kluczowych momentów podstrony perfum: wstęp, hover, klik (lewitacja), środki paneli, formularz.
// Użycie: node scripts/shots-perfume.mjs <katalog> <szerokości> [panele, np. "0:title,0:notes"]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const [out = 'screens', widthsArg = '1440', panelsArg = ''] = process.argv.slice(2);
const url = (process.env.URL || 'http://localhost:4173/casanova-barbershop') + '/perfumy/';
const dpr = Number(process.env.DPR || 1);
const heights = { 375: 812, 414: 896, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

for (const w of widthsArg.split(',').map(Number)) {
  const h = heights[w] || 900;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 768 });
  page.on('pageerror', (e) => console.log('BŁĄD strony:', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('konsola:', m.text().slice(0, 200)); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4500);
  const shot = (name) => page.screenshot({ path: `${out}/${name}-${w}.png` });
  await shot('01-wstep');
  if (process.env.HOVER && w >= 1024) {
    await page.hover('[data-pick="1"]');
    await page.waitForTimeout(1200);
    await shot('02-hover');
  }
  const scrollToY = async (target) => {
    const cur = await page.evaluate(() => window.scrollY);
    const steps = Math.max(1, Math.ceil(Math.abs(target - cur) / 140));
    for (let i = 1; i <= steps; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(cur + ((target - cur) * i) / steps));
      await page.waitForTimeout(25);
    }
    await page.waitForTimeout(2200);
  };
  for (const item of panelsArg.split(',').filter(Boolean)) {
    const [ch, panel] = item.split(':');
    const y = await page.evaluate(([ch, panel]) => {
      const el = ch === 'signup' ? document.querySelector('[data-signup-section]') : document.querySelector(`[data-chapter="${ch}"] [data-panel="${panel}"]`);
      const r = el.getBoundingClientRect();
      return Math.max(0, r.top + window.scrollY + r.height / 2 - window.innerHeight / 2);
    }, [ch, panel]);
    await scrollToY(y);
    await shot(`p-${ch}-${panel || ''}`);
  }
  if (process.env.CLICK) {
    await scrollToY(0);
    await page.click(`[data-pick="${process.env.CLICK}"]`);
    await page.waitForTimeout(900);
    await shot('03-klik-lewitacja');
    await page.waitForTimeout(2600);
    await shot('04-po-kliknieciu');
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) console.log(w, 'poziomy overflow:', overflow);
  await page.close();
}
await browser.close();
