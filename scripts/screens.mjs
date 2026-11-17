// Zrzuty ekranu strony (Playwright). Wymaga działającego `npm run preview` (port 4173).
// Użycie: node scripts/screens.mjs [katalog_wyjściowy] [szerokości, np. 375,768,1440] [full|viewport]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const out = process.argv[2] || 'screens';
const widths = (process.argv[3] || '375,768,1440').split(',').map(Number);
const mode = process.argv[4] || 'full';
const url = process.env.URL || 'http://localhost:4173/casanova-barbershop/';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const w of widths) {
  const h = w < 600 ? 812 : w < 1100 ? 1024 : 900;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle' });
  if (mode === 'full') {
    // przewiń całą stronę, żeby uruchomić animacje wejścia
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(h * 0.6)) {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      await page.waitForTimeout(160);
    }
    await page.waitForTimeout(1600);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/full-${w}.png`, fullPage: true });
  } else {
    await page.waitForTimeout(3200);
    await page.screenshot({ path: `${out}/view-${w}.png` });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(w, 'poziomy overflow:', overflow);
  await page.close();
}
await browser.close();
