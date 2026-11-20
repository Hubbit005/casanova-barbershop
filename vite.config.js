import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

const root = import.meta.dirname;
const partialsDir = resolve(root, 'src/partials');
const stylesDir = resolve(root, 'src/styles');
const INLINE_CSS = ['loader.css'];

// Wstawki HTML wspólne dla wszystkich stron (nawigacja, stopka, „Dalej”).
// W stronie: <!-- @include nav active="o-nas" -->. W pliku wstawki:
//   {{root}}            ścieżka względna do katalogu głównego strony ("./" albo "../")
//   {{nazwa}}           wartość atrybutu z @include
//   {{current:o-nas}}   aria-current="page", gdy active="o-nas"
//   {{css:loader.css}}  treść pliku z src/styles/ (v4: style ekranu ładowania inline w <head>)
// Wynik jest statycznym HTML-em (działa bez JS), w dev i w buildzie.
function partials() {
  const INCLUDE = /<!--\s*@include\s+([\w-]+)((?:\s+[\w-]+="[^"]*")*)\s*-->/g;
  const ATTR = /([\w-]+)="([^"]*)"/g;
  const render = (html, rootPath, depth = 0) => html.replace(INCLUDE, (_, name, rawAttrs) => {
    if (depth > 4) throw new Error(`Zbyt głębokie zagnieżdżenie wstawek: ${name}`);
    const attrs = Object.fromEntries([...rawAttrs.matchAll(ATTR)].map((m) => [m[1], m[2]]));
    let out = readFileSync(resolve(partialsDir, `${name}.html`), 'utf8');
    out = out
      .replace(/\{\{css:([\w.-]+)\}\}/g, (__, file) => readFileSync(resolve(stylesDir, file), 'utf8'))
      .replace(/\{\{current:([\w-]+)\}\}/g, (__, page) => (attrs.active === page ? 'aria-current="page"' : ''))
      .replace(/\{\{root\}\}/g, rootPath)
      .replace(/\{\{([\w-]+)\}\}/g, (__, key) => attrs[key] ?? '');
    return render(out, rootPath, depth + 1);
  });
  return {
    name: 'casanova-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // /index.html → "./", /o-nas/index.html → "../"
        const depth = ctx.path.split('/').filter(Boolean).length - 1;
        return render(html, depth ? '../'.repeat(depth) : './');
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(partialsDir) || INLINE_CSS.some((f) => file === resolve(stylesDir, f))) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

// GitHub Pages: strona serwowana spod /<nazwa-repozytorium>/
export default defineConfig({
  base: '/casanova-barbershop/',
  plugins: [partials()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        'o-nas': resolve(root, 'o-nas/index.html'),
        perfumy: resolve(root, 'perfumy/index.html'),
        uslugi: resolve(root, 'uslugi/index.html'),
        'dobierz-fryzure': resolve(root, 'dobierz-fryzure/index.html'),
        lokalizacje: resolve(root, 'lokalizacje/index.html'),
        'opinie-i-kontakt': resolve(root, 'opinie-i-kontakt/index.html'),
      },
      output: {
        // biblioteki ruchu w osobnym pliku (wspólny dla wszystkich stron, dobrze się cache'uje)
        manualChunks: { motion: ['gsap', 'gsap/ScrollTrigger', 'lenis'] },
      },
    },
  },
});
